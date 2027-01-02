"""The raw archive (PRD 9.1 principle 4): every response, compressed and timestamped, so any
published number can be traced back to exactly what the provider sent and re-parsed.
"""

from __future__ import annotations

import asyncio
import gzip
import json
import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Protocol

import httpx

from .keys import key_headers
from .models import RawResponse


def archive_key(run_id: str, adapter_id: str, label: str, content_type: str) -> str:
    now = datetime.now(UTC)
    ext = "json" if "json" in content_type else "html" if "html" in content_type else "txt"
    safe = "".join(c if c.isalnum() or c in "-_." else "_" for c in label)
    return f"{now:%Y/%m/%d}/{run_id}/{adapter_id}/{now:%H%M%S%f}_{safe}.{ext}.gz"


class Archive(Protocol):
    async def save(self, run_id: str, adapter_id: str, label: str, raw: RawResponse) -> str: ...
    async def put(self, key: str, data: bytes) -> None: ...
    def path(self, key: str) -> str: ...


class LocalArchive:
    """Writes to engine/.archive. For development and tests; gitignored."""

    def __init__(self, root: Path) -> None:
        self.root = root

    async def save(self, run_id: str, adapter_id: str, label: str, raw: RawResponse) -> str:
        key = archive_key(run_id, adapter_id, label, raw.content_type)
        await self.put(key, gzip.compress(raw.body))
        return self.path(key)

    async def put(self, key: str, data: bytes) -> None:
        path = self.root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def path(self, key: str) -> str:
        return f"local:{key}"


class SupabaseArchive:
    """Uploads to the private `raw-archive` bucket in Supabase Storage."""

    BUCKET = "raw-archive"

    def __init__(self, url: str, service_key: str, client: httpx.AsyncClient) -> None:
        self.base = f"{url.rstrip('/')}/storage/v1/object/{self.BUCKET}"
        self.headers = key_headers(service_key)
        self.client = client

    @classmethod
    def from_env(cls, client: httpx.AsyncClient) -> SupabaseArchive:
        return cls(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"], client)

    async def save(self, run_id: str, adapter_id: str, label: str, raw: RawResponse) -> str:
        key = archive_key(run_id, adapter_id, label, raw.content_type)
        await self.put(key, gzip.compress(raw.body))
        return self.path(key)

    async def put(self, key: str, data: bytes) -> None:
        r = await self.client.post(
            f"{self.base}/{key}",
            content=data,
            headers={**self.headers, "Content-Type": "application/gzip", "x-upsert": "false"},
        )
        r.raise_for_status()

    def path(self, key: str) -> str:
        return f"storage:{self.BUCKET}/{key}"


class Bundle:
    """One run's answers in a few files instead of one file each (D355).

    Storage keeps a row of about 2 KB in the database for every file, so a thousand small
    answers a day cost more database room than the prices in them. Each file holds up to
    PER_FILE answers, one JSON object a line, and an answer's path is the file's path, a #
    and its line number, counted from 1. Nothing is uploaded until a file is full or the run
    calls close(), which it does before it saves a single price.
    """

    PER_FILE = 200

    def __init__(self, archive: Archive, run_id: str, adapter_id: str) -> None:
        self.archive, self.run_id, self.adapter_id = archive, run_id, adapter_id
        self.lines: list[bytes] = []
        self._next_file()

    def _next_file(self) -> None:
        self.lines = []
        self.key = archive_key(self.run_id, self.adapter_id, "answers", "").replace(".txt.gz", ".jsonl.gz")

    async def save(self, run_id: str, adapter_id: str, label: str, raw: RawResponse) -> str:
        self.lines.append(json.dumps({
            "label": label, "at": datetime.now(UTC).isoformat(), "url": raw.url, "status": raw.status_code,
            "content_type": raw.content_type, "body": raw.body.decode("utf-8", "backslashreplace"),
        }).encode())
        path = f"{self.archive.path(self.key)}#{len(self.lines)}"
        if len(self.lines) >= self.PER_FILE:
            await self.close()
        return path

    async def close(self) -> None:
        if not self.lines:
            return
        data = gzip.compress(b"\n".join(self.lines) + b"\n")
        for wait in (2, 10, None):  # a whole file of answers is worth trying again for
            try:
                await self.archive.put(self.key, data)
                break
            except httpx.HTTPError as e:
                if getattr(getattr(e, "response", None), "status_code", None) == 409:
                    break  # the try before did arrive
                if wait is None:
                    raise
                await asyncio.sleep(wait)
        self._next_file()
