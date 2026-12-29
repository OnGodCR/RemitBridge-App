import json
from datetime import UTC, datetime, timedelta

import httpx
import respx

from remitbridge_engine.adapters.base import Adapter, AdapterMeta, RouteSupport
from remitbridge_engine.adapters.manual import ManualAdapter
from remitbridge_engine.archive import LocalArchive
from remitbridge_engine.http import PoliteClient
from remitbridge_engine.models import (
    DeliveryMethod,
    ParsedQuote,
    RawResponse,
    RunStatus,
    Strategy,
    ValidationStatus,
)
from remitbridge_engine.runner import run_adapter
from remitbridge_engine.store import LocalStore

from .conftest import mid

URL = "https://provider.example/api/quote"


class FakeAdapter(Adapter):
    """The smallest honest adapter: one JSON endpoint, one route, one method."""

    meta = AdapterMeta(
        adapter_id="fake", provider_id="fake", provider_name="Fake", provider_type="mto",
        website="https://provider.example", version="1", maintainer="tests",
        last_verified="2026-09-28", robots_note="test", terms_note="test",
    )
    strategies = (Strategy.JSON_ENDPOINT,)

    def corridors(self):
        return [RouteSupport("us-in", (DeliveryMethod.BANK_DEPOSIT,))]

    async def fetch_quote(self, http, strategy, req):
        r = await http.get(URL, params={"amount": req.send_amount})
        return RawResponse(r.content, r.headers.get("content-type", ""), str(r.url), r.status_code)

    def parse(self, raw, req):
        d = json.loads(raw.body)
        return ParsedQuote(send_amount=d["send"], fee=d["fee"], offered_rate=d["rate"],
                           amount_received=d["receive"])


def respond(request, *, shape="v1"):
    amount = float(request.url.params["amount"])
    fee, rate = 3.99, 95.1
    body = {"send": amount, "fee": fee, "rate": rate, "receive": round((amount - fee) * rate, 2)}
    if shape == "v2":
        body["newField"] = "x"
    return httpx.Response(200, json=body)


def setup(tmp_path, no_sleep):
    return {
        "store": LocalStore(tmp_path / "store.json"),
        "archive": LocalArchive(tmp_path / "archive"),
        "http": PoliteClient(sleep=no_sleep),
        "mid_rates": {("USD", "INR"): mid()},
    }


@respx.mock
async def test_full_run_publishes_the_grid_and_archives_every_response(tmp_path, no_sleep):
    respx.get(URL).mock(side_effect=respond)
    env = setup(tmp_path, no_sleep)
    report = await run_adapter(FakeAdapter(), **env)
    assert report.status == RunStatus.SUCCESS and report.published == 5
    quotes = list(env["store"].data["quotes"].values())
    assert all(q["raw_archive_path"].startswith("local:") for q in quotes)
    assert len(list((tmp_path / "archive").rglob("*.gz"))) == 5
    assert {q["mid_market_source"] for q in quotes} == {"Frankfurter"}


@respx.mock
async def test_rerunning_never_duplicates_quotes(tmp_path, no_sleep):
    respx.get(URL).mock(side_effect=respond)
    env = setup(tmp_path, no_sleep)
    await run_adapter(FakeAdapter(), **env)
    await run_adapter(FakeAdapter(), **env)
    assert len(env["store"].data["quotes"]) == 5


@respx.mock
async def test_a_changed_response_shape_is_held_even_when_parsing_works(tmp_path, no_sleep):
    env = setup(tmp_path, no_sleep)
    respx.get(URL).mock(side_effect=respond)
    await run_adapter(FakeAdapter(), **env)
    env["store"].data["quotes"].clear()
    respx.get(URL).mock(side_effect=lambda r: respond(r, shape="v2"))
    report = await run_adapter(FakeAdapter(), **env)
    assert report.error_class == "schema_drift" and report.published == 0
    assert report.quarantined == 5


@respx.mock
async def test_blocked_stops_at_once_and_opens_the_breaker(tmp_path, no_sleep):
    route = respx.get(URL).mock(return_value=httpx.Response(403))
    env = setup(tmp_path, no_sleep)
    report = await run_adapter(FakeAdapter(), **env)
    assert report.status == RunStatus.BLOCKED and route.call_count == 1
    again = await run_adapter(FakeAdapter(), **env)
    assert again.status == RunStatus.SKIPPED and route.call_count == 1


@respx.mock
async def test_breaker_opens_after_repeated_failures(tmp_path, no_sleep):
    respx.get(URL).mock(return_value=httpx.Response(200, json={"unexpected": True}))
    env = setup(tmp_path, no_sleep)
    for _ in range(3):
        assert (await run_adapter(FakeAdapter(), **env)).status == RunStatus.FAILED
    assert (await run_adapter(FakeAdapter(), **env)).status == RunStatus.SKIPPED


async def test_manual_quotes_go_through_the_same_gate(tmp_path, no_sleep):
    now = datetime.now(UTC)
    obs = {
        "provider_id": "remitly", "route_id": "us-in", "send_amount": 500,
        "delivery_method": "bank_deposit", "fee": 3.99, "offered_rate": 95.1,
        "amount_received": round((500 - 3.99) * 95.1, 2), "observed_at": (now - timedelta(days=2)).isoformat(),
        "observed_by": "tests", "source_url": "https://www.remitly.com/us/en/india",
    }
    stale = {**obs, "send_amount": 1000, "amount_received": round((1000 - 3.99) * 95.1, 2),
             "observed_at": (now - timedelta(days=8)).isoformat()}
    wrong = {**obs, "send_amount": 200, "amount_received": 99999}
    d = tmp_path / "manual"
    d.mkdir()
    (d / "2026-09-28.json").write_text(json.dumps([obs, stale, wrong]))
    env = setup(tmp_path, no_sleep)
    saved_mid(env["store"], now - timedelta(days=2), 95.9)
    report = await run_adapter(ManualAdapter(d), **env)
    # Two days old publishes; the eight-day-old one has no mid-market rate from its time, so
    # it is held by name rather than measured against today's (D201).
    assert report.published == 1 and report.rejected == 1 and report.failed_requests == 1
    assert "no cross-checked USD/INR rate on file" in report.errors[0]
    [published] = [q for q in env["store"].data["quotes"].values()
                   if q["validation_status"] == ValidationStatus.PUBLISHED]
    assert published["provider_id"] == "remitly" and published["source"] == "manual"


def saved_mid(store, at, rate):
    store.data["mid_market"].append({
        "send_currency": "USD", "receive_currency": "INR", "rate": rate, "source": "Frankfurter",
        "is_reference": True, "rate_date": at.date().isoformat(), "fetched_at": at.isoformat(),
    })


async def test_an_old_price_publishes_against_the_rate_of_its_own_day(tmp_path, no_sleep):
    read_at = datetime.now(UTC) - timedelta(days=60)
    def obs(at, rate):
        return {
            "provider_id": "remitly", "route_id": "us-in", "send_amount": 500,
            "delivery_method": "bank_deposit", "fee": 0, "offered_rate": rate,
            "amount_received": 500 * rate, "observed_at": at.isoformat(), "observed_by": "tests",
            "source_url": "https://www.remitly.com/us/en/india",
        }
    d = tmp_path / "manual"
    d.mkdir()
    (d / "a.json").write_text(json.dumps([obs(read_at - timedelta(days=7), 87.0), obs(read_at, 88.0)]))
    env = setup(tmp_path, no_sleep)
    saved_mid(env["store"], read_at + timedelta(hours=5), 88.5)
    saved_mid(env["store"], read_at + timedelta(days=2), 93.0)
    report = await run_adapter(ManualAdapter(d), **env)
    assert report.published == 1  # the newest reading only; the week before it is replaced
    [q] = env["store"].data["quotes"].values()
    assert q["offered_rate"] == 88.0 and q["mid_market_rate"] == 88.5
    assert q["captured_at"] == read_at.isoformat()

    again = await run_adapter(ManualAdapter(d), **env)  # published once, never rewritten
    assert again.published == 0 and again.skipped == 1 and str(again.status) == "success"


async def test_prices_entered_in_the_app_get_their_outcome_written_back(tmp_path, no_sleep):
    now = datetime.now(UTC)
    base = {
        "provider_id": "wise", "route_id": "us-in", "send_amount": 200,
        "delivery_method": "bank_deposit", "payment_method": "bank_account", "fee": 2.5,
        "offered_rate": 95.1, "pickup_charge": 0, "observed_at": now.isoformat(),
        "observed_by": "8f7c0d1e-0000-4000-8000-000000000001",
        "source_url": "https://wise.com/us/send-money/send-money-to-india",
    }
    good = {**base, "row_id": 1, "amount_received": round((200 - 2.5) * 95.1, 2)}
    wrong = {**base, "row_id": 2, "send_amount": 500, "amount_received": 1.0}
    old = {**base, "row_id": 3, "send_amount": 1000,
           "amount_received": round((1000 - 2.5) * 95.1, 2),
           "observed_at": (now - timedelta(days=8)).isoformat()}
    env = setup(tmp_path, no_sleep)
    store = env["store"]
    store.data["manual_observations"] = [dict(good), dict(wrong), dict(old)]

    saved_mid(store, now - timedelta(days=8), 95.9)

    rows = await store.pending_manual_observations()
    report = await run_adapter(ManualAdapter(None, rows), **env)

    assert report.published == 2 and report.rejected == 1
    status = {o["row_id"]: o["status"] for o in store.data["manual_observations"]}
    assert status == {1: "published", 2: "rejected", 3: "published"}  # no age limit (D201)
    [wrong_row] = [o for o in store.data["manual_observations"] if o["row_id"] == 2]
    assert any(n.startswith("math:") for n in wrong_row["result_notes"])
    assert await store.pending_manual_observations() == []
