"""rb-engine: the command the scheduled workflows run.

    rb-engine run [--adapter ID ...] [--store local|supabase] [--skip-manual]
    rb-engine health [--store local|supabase]
    rb-engine fx
    rb-engine accept-drift ADAPTER_ID [--store local|supabase]

`--store local` (the default) writes to engine/.local and engine/.archive, so the whole
pipeline can run on a laptop with no Supabase project and no keys.
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import sys
from datetime import UTC, datetime
from pathlib import Path

import httpx

from . import config as C
from .adapters.manual import ManualAdapter
from .adapters.wise import WiseAdapter
from .adapters.wise_estimates import WiseEstimateAdapter, estimate_adapters, name_key
from .archive import LocalArchive, SupabaseArchive
from .fx import FxUnavailable
from .http import PoliteClient
from .models import MidMarketRate, RunStatus
from .registry import MANUAL_DIR, all_adapters
from .runner import RunReport, mid_rates_for, run_adapter
from .store import LocalStore, SupabaseStore

ENGINE_DIR = Path(__file__).resolve().parents[2]


def _backends(kind: str, client: httpx.AsyncClient):
    if kind == "supabase":
        return SupabaseStore.from_env(client), SupabaseArchive.from_env(client)
    return LocalStore(ENGINE_DIR / ".local" / "store.json"), LocalArchive(ENGINE_DIR / ".archive")


def drop_unknown_routes(known: set[str] | None) -> list[str]:
    """Leaves out routes config.py has and the database doesn't yet (D315).

    Migrations are run by hand, so the code can arrive first. One price on a route the
    database doesn't know would fail the whole save, the other routes' prices included.
    """
    missing = [] if known is None else sorted(set(C.ROUTES_BY_ID) - known)
    for route_id in missing:
        del C.ROUTES_BY_ID[route_id]
    return missing


async def _run(args) -> int:
    adapters = [a for a in all_adapters() if not args.adapter or a.meta.adapter_id in args.adapter]
    if args.skip_manual:
        # Scheduled runs: manual quotes run when a file is added, not every six hours.
        adapters = [a for a in adapters if a.meta.adapter_id != "manual"]
        if not adapters:
            print("no scraping adapters registered yet; nothing to run")
            return 0
    if not adapters:
        print(f"no adapters match {args.adapter}", file=sys.stderr)
        return 2
    async with httpx.AsyncClient(timeout=C.REQUEST_TIMEOUT_S) as backend_client:
        store, archive = _backends(args.store, backend_client)
        if waiting := drop_unknown_routes(await store.route_ids()):
            print(f"{len(waiting)} routes wait for their migration: {', '.join(waiting)}")
        # The manual adapter also takes prices entered in the app that are waiting to be
        # checked (DECISIONS.md D54).
        adapters = [
            ManualAdapter(MANUAL_DIR, await store.pending_manual_observations())
            if isinstance(a, ManualAdapter) else a
            for a in adapters
        ]
        http = PoliteClient()
        try:
            reports, estimates = [], []
            for adapter in adapters:  # isolated: one adapter's failure never stops another
                try:
                    if isinstance(adapter, WiseAdapter):
                        adapter.plan(await _schedule(store, "asked"), datetime.now(UTC))
                    reports.append(await run_adapter(adapter, store=store, archive=archive, http=http))
                except Exception as e:  # noqa: BLE001
                    print(f"{adapter.meta.adapter_id}: crashed: {e!r}", file=sys.stderr)
                    reports.append(None)
                if isinstance(adapter, WiseAdapter):
                    await _mark(store, "asked", adapter.asked)
                    estimates = await _run_estimates(adapter, store, archive, http)
            await store.prune_quiet_routes()
        finally:
            await http.aclose()
    for r in reports + estimates:
        if r:
            print(r.line())
    bad = [r for r in reports if r is None or r.status in (RunStatus.FAILED, RunStatus.BLOCKED)]
    # One provider with nothing usable today is normal among Wise's estimates (a refused price
    # is the check working). All of them failing, or a crash, is not.
    stuck = estimates and all(r is None or r.status == RunStatus.FAILED for r in estimates)
    return 1 if bad or stuck or None in estimates else 0


SCHEDULE = "wise-schedule"  # an adapter_state row that remembers when each route was last done


async def _schedule(store, kind: str) -> dict[str, str]:
    """When each route was last asked for ("asked") or had its estimates saved ("estimates")."""
    return ((await store.get_adapter_state(SCHEDULE)).get("fingerprints") or {}).get(kind) or {}


async def _mark(store, kind: str, routes: set[str]) -> None:
    if not routes:
        return
    kept = (await store.get_adapter_state(SCHEDULE)).get("fingerprints") or {}
    at = datetime.now(UTC).isoformat()
    done = {**(kept.get(kind) or {}), **dict.fromkeys(routes, at)}
    await store.set_adapter_state(SCHEDULE, fingerprints={**kept, kind: done})


async def _run_estimates(wise: WiseAdapter, store, archive, http: PoliteClient) -> list[RunReport | None]:
    """The other providers in the answers Wise just gave (D211), about twice a day for each
    route (D314), with no new requests."""
    try:
        if not await store.takes_wise_estimates():
            print("wise estimates: waiting for migration 20261224000000_wise_estimates")
            return []
        now, last = datetime.now(UTC), await _schedule(store, "estimates")
        routes = {
            r for r in {q.route_id for q in wise.answers}
            if r not in last
            or (now - datetime.fromisoformat(last[r])).total_seconds() >= C.WISE_ESTIMATES_EVERY_S
        }
        known = await store.providers()
        due: list[WiseEstimateAdapter] = [
            a for a in estimate_adapters(wise, {name_key(n): i for i, n in known.items()}, routes)
            if a.requests()
        ]
        if not due:
            return []
        for a in due:
            if a.meta.provider_id not in known:
                await store.add_provider(a.meta.provider_id, a.meta.provider_name, a.meta.provider_type)
                print(f"wise estimates: new provider {a.meta.provider_name} ({a.meta.provider_id})")
        # One set of mid-market rates for all of them, rather than one lookup each.
        rates = await mid_rates_for({(r.send_currency, r.receive_currency) for a in due for r in a.requests()},
                                    ask_wise=False)
        await store.save_mid_market([m for m in rates.values() if isinstance(m, MidMarketRate)])
    except Exception as e:  # noqa: BLE001 - never costs Wise's own prices or the next adapter
        print(f"wise estimates: crashed: {e!r}", file=sys.stderr)
        return [None]
    reports: list[RunReport | None] = []
    for a in due:
        try:
            reports.append(await run_adapter(a, store=store, archive=archive, http=http, mid_rates=rates))
        except Exception as e:  # noqa: BLE001
            print(f"{a.meta.adapter_id}: crashed: {e!r}", file=sys.stderr)
            reports.append(None)
    await _mark(store, "estimates", routes)
    return reports


async def _health(args) -> int:
    http = PoliteClient()
    failed = 0
    try:
        for adapter in all_adapters():
            try:
                await adapter.health_check(http)
                print(f"{adapter.meta.adapter_id}: ok")
            except Exception as e:  # noqa: BLE001
                failed += 1
                print(f"{adapter.meta.adapter_id}: FAILED {e!r}")
    finally:
        await http.aclose()
    return 1 if failed else 0


async def _fx(args) -> int:
    rates = await mid_rates_for({(r.send_currency, r.receive_currency) for r in C.ALL_ROUTES})
    for (base, ccy), r in rates.items():
        if isinstance(r, FxUnavailable):
            print(f"{base}/{ccy}: HELD  {r}")
        else:
            checks = ", ".join(f"{s} {v}" for s, v in r.checks)
            print(f"{base}/{ccy}: {r.rate} ({r.source}, {r.rate_date}) | {checks} | "
                  f"disagree {r.disagreement_pct:.3f}%")
    return 0


async def _accept_drift(args) -> int:
    async with httpx.AsyncClient(timeout=C.REQUEST_TIMEOUT_S) as client:
        store, _ = _backends(args.store, client)
        await store.set_adapter_state(args.adapter_id, fingerprints={})
    print(f"{args.adapter_id}: fingerprints cleared; the next run records the new shape")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="rb-engine")
    sub = p.add_subparsers(dest="cmd", required=True)
    run = sub.add_parser("run", help="run adapters and publish what passes the gate")
    run.add_argument("--adapter", action="append", help="adapter id; repeat for several")
    run.add_argument("--store", choices=["local", "supabase"], default="local")
    run.add_argument("--skip-manual", action="store_true", help="for scheduled runs")
    health = sub.add_parser("health", help="one cheap known-good request per adapter")
    health.add_argument("--store", choices=["local", "supabase"], default="local")
    sub.add_parser("fx", help="show today's cross-checked mid-market rates")
    acc = sub.add_parser("accept-drift", help="accept a changed response shape after review")
    acc.add_argument("adapter_id")
    acc.add_argument("--store", choices=["local", "supabase"], default="local")
    args = p.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    handler = {"run": _run, "health": _health, "fx": _fx, "accept-drift": _accept_drift}[args.cmd]
    return asyncio.run(handler(args))


if __name__ == "__main__":
    sys.exit(main())
