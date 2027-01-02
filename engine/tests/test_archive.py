"""A run's answers kept together (D355)."""

import gzip
import json

import httpx
import pytest

from remitbridge_engine import archive as archive_module
from remitbridge_engine.archive import Bundle, LocalArchive
from remitbridge_engine.models import RawResponse


def answer(n: int) -> RawResponse:
    return RawResponse(json.dumps({"n": n}).encode(), "application/json", "https://x.test", 200)


async def test_a_full_file_starts_another_and_every_path_finds_its_answer(tmp_path, monkeypatch):
    monkeypatch.setattr(Bundle, "PER_FILE", 2)
    b = Bundle(LocalArchive(tmp_path), "run", "wise")
    paths = [await b.save("run", "wise", f"r{n}", answer(n)) for n in range(5)]
    await b.close()
    await b.close()  # nothing left: no empty file
    assert len(list(tmp_path.rglob("*.gz"))) == 3
    for n, p in enumerate(paths):
        file, line = p.removeprefix("local:").split("#")
        kept = gzip.decompress((tmp_path / file).read_bytes()).decode().splitlines()[int(line) - 1]
        assert json.loads(json.loads(kept)["body"]) == {"n": n}


async def test_an_upload_is_tried_again_and_a_lost_one_stops_the_run(tmp_path, monkeypatch):
    async def no_wait(_):
        pass
    monkeypatch.setattr(archive_module.asyncio, "sleep", no_wait)

    class Flaky(LocalArchive):
        fails = 2

        async def put(self, key, data):
            if self.fails:
                self.fails -= 1
                raise httpx.ConnectError("reset")
            await super().put(key, data)

    store = Flaky(tmp_path)
    b = Bundle(store, "run", "wise")
    await b.save("run", "wise", "r", answer(1))
    await b.close()
    assert len(list(tmp_path.rglob("*.gz"))) == 1

    store.fails = 3
    await b.save("run", "wise", "r", answer(2))
    with pytest.raises(httpx.ConnectError):  # no price may point at an answer that isn't there
        await b.close()
