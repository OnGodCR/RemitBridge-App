"""The Wise adapter against real Comparison API responses (tests/fixtures/wise), captured
2026-09-30 and trimmed to Wise plus one other provider, which must be ignored."""

import gzip
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest
import respx

from remitbridge_engine.adapters import wise as wise_module
from remitbridge_engine.adapters.wise import API, WiseAdapter, _delivery
from remitbridge_engine.archive import LocalArchive
from remitbridge_engine.config import ROUTES_BY_ID, TIER4_ROUTES, TIER5_ROUTES, RouteConfig
from remitbridge_engine.fx import wise_live_mid
from remitbridge_engine.http import AdapterError, PoliteClient
from remitbridge_engine.models import (
    DeliveryMethod,
    PaymentMethod,
    QuoteRequest,
    RawResponse,
    RunStatus,
    Strategy,
)
from remitbridge_engine.runner import run_adapter
from remitbridge_engine.store import LocalStore

from .conftest import mid

FIXTURES = Path(__file__).parent / "fixtures" / "wise"
PAIRS = {"us-in": "INR", "us-mx": "MXN", "us-ph": "PHP", "us-vn": "VND"}


def fixture(ccy: str, *, fresh: bool = True) -> dict:
    d = json.loads((FIXTURES / f"usd-{ccy.lower()}-500.json").read_text())
    if fresh:  # the captured time would age past MAX_AGE; the prices themselves don't change
        for p in d["providers"]:
            for q in p["quotes"]:
                q["dateCollected"] = datetime.now(UTC).isoformat().replace("+00:00", "Z")
    return d


def raw(body: dict) -> RawResponse:
    return RawResponse(json.dumps(body).encode(), "application/json", API)


def req(route: str = "us-in", amount: float = 500.0) -> QuoteRequest:
    return QuoteRequest(route, "USD", PAIRS[route], amount, DeliveryMethod.BANK_DEPOSIT)


@pytest.mark.parametrize("route,fee,rate,received", [
    ("us-in", 9.17, 95.9588, 47099.46),
    ("us-mx", 9.59, 18.0757, 8864.5),
    ("us-ph", 9.43, 62.8032, 30809.37),
    ("us-vn", 10.56, 25962.0, 12706841.0),
])
def test_reads_wise_own_quote_and_nothing_else(route, fee, rate, received):
    q = WiseAdapter().parse(raw(fixture(PAIRS[route])), req(route))
    assert (q.fee, q.offered_rate, q.amount_received) == (fee, rate, received)
    assert q.send_amount == 500 and q.delivery_time == "under an hour"
    assert q.captured_at is not None and q.source_url == API


def test_every_route_is_a_bank_deposit_paid_from_a_bank_account():
    reqs = WiseAdapter().requests()
    assert {r.route_id for r in reqs} == set(ROUTES_BY_ID)
    assert {(r.delivery_method, r.payment_method) for r in reqs} == {
        (DeliveryMethod.BANK_DEPOSIT, PaymentMethod.BANK_ACCOUNT)
    }
    # D158's routes x the 5-amount grid, D315's x two, and D327's x two or one
    assert len(reqs) == 26 * 5 + 109 * 2 + sum(len(r.amounts) for r in TIER4_ROUTES) + len(TIER5_ROUTES)


def test_an_answer_for_another_pair_or_amount_is_refused():
    body = fixture("INR")
    with pytest.raises(ValueError, match="pair"):
        WiseAdapter().parse(raw(body), req("us-mx"))
    with pytest.raises(ValueError, match="amount"):
        WiseAdapter().parse(raw(body), req("us-in", 1000))


def test_no_wise_or_two_wise_quotes_is_refused_not_guessed():
    body = fixture("INR")
    others = {**body, "providers": [p for p in body["providers"] if p["alias"] != "wise"]}
    with pytest.raises(ValueError, match="0 times"):
        WiseAdapter().parse(raw(others), req())
    doubled = fixture("INR")
    [wise] = [p for p in doubled["providers"] if p["alias"] == "wise"]
    wise["quotes"] = wise["quotes"] * 2
    with pytest.raises(ValueError, match="found 2"):
        WiseAdapter().parse(raw(doubled), req())


def test_a_quote_for_another_country_is_not_used():
    body = fixture("INR")
    [wise] = [p for p in body["providers"] if p["alias"] == "wise"]
    wise["quotes"][0]["targetCountry"] = "NP"
    with pytest.raises(ValueError, match="found 0"):
        WiseAdapter().parse(raw(body), req())


def test_a_stale_price_is_refused():
    body = fixture("INR", fresh=False)
    [wise] = [p for p in body["providers"] if p["alias"] == "wise"]
    wise["quotes"][0]["dateCollected"] = (datetime.now(UTC) - timedelta(hours=7)).isoformat()
    with pytest.raises(ValueError, match="too long ago"):
        WiseAdapter().parse(raw(body), req())


@pytest.mark.parametrize("est,words", [
    ({"providerGivesEstimate": True, "duration": {"min": "PT44M27S", "max": "PT44M27S"}}, "under an hour"),
    ({"providerGivesEstimate": True, "duration": {"min": None, "max": "PT3H10M"}}, "about 4 hours"),
    ({"providerGivesEstimate": True, "duration": {"min": "P2D", "max": None}}, "about 2 days"),
    ({"providerGivesEstimate": True, "duration": {"min": "PT1H", "max": "PT1H"}}, "about 1 hour"),
    ({"providerGivesEstimate": False, "duration": {"min": "PT1H", "max": "PT1H"}}, None),
    ({}, None),
])
def test_delivery_estimate_in_plain_words(est, words):
    assert _delivery(est) == words


@respx.mock
async def test_a_full_run_publishes_all_four_routes_through_the_gate(tmp_path, no_sleep):
    def answer(request):
        ccy = request.url.params["targetCurrency"]
        amount = float(request.url.params["sendAmount"])
        body = fixture(ccy)
        body["amount"] = amount
        [wise] = [p for p in body["providers"] if p["alias"] == "wise"]
        q = wise["quotes"][0]
        q["receivedAmount"] = round((amount - q["fee"]) * q["rate"], 2)
        return httpx.Response(200, json=body)

    route = respx.get(API).mock(side_effect=answer)
    store = LocalStore(tmp_path / "store.json")
    report = await run_adapter(
        _FourRoutes(),
        store=store,
        archive=LocalArchive(tmp_path / "archive"),
        http=PoliteClient(sleep=no_sleep),
        mid_rates={
            ("USD", "INR"): mid("INR", 95.95), ("USD", "MXN"): mid("MXN", 18.07),
            ("USD", "PHP"): mid("PHP", 62.80), ("USD", "VND"): mid("VND", 25960.0),
        },
    )
    assert report.status == RunStatus.SUCCESS and report.published == 20
    assert route.call_count == 20
    quotes = list(store.data["quotes"].values())
    assert {q["provider_id"] for q in quotes} == {"wise"}  # never the competitors in the response
    assert {q["source"] for q in quotes} == {"api"}
    # All 20 answers in one file, each price pointing at its own line (D355).
    [file] = (tmp_path / "archive").rglob("*.gz")
    lines = gzip.decompress(file.read_bytes()).decode().splitlines()
    assert len(lines) == 20
    for q in quotes:
        path, n = q["raw_archive_path"].split("#")
        assert path == f"local:{file.relative_to(tmp_path / 'archive')}"
        kept = json.loads(lines[int(n) - 1])
        assert kept["label"].startswith(q["route_id"]) and kept["status"] == 200
        assert json.loads(kept["body"])["targetCurrency"] == q["receive_currency"]
    # Considerate: requests are spaced by the adapter's delay. The client sleeps for what's
    # left of it since the previous request, so each sleep is a hair under 5 seconds.
    assert len(no_sleep.calls) >= 19 and min(no_sleep.calls) > WiseAdapter.meta.min_delay_s - 0.5


class _FourRoutes(WiseAdapter):
    """The adapter on the four routes the saved answers cover."""

    def corridors(self):
        return [c for c in super().corridors() if c.route_id in PAIRS]



def test_the_live_rate_can_be_read_from_the_estimates_when_wise_has_no_quote():
    body = fixture("INR")
    assert wise_live_mid(body) == 95.9588
    body["providers"] = [p for p in body["providers"] if p["alias"] != "wise"]
    assert wise_live_mid(body) == pytest.approx(95.9588, rel=0.0005)  # OFX's rate, its markup taken off
    [ofx] = body["providers"]
    odd = {**ofx, "quotes": [{**ofx["quotes"][0], "markup": 0.0}]}
    assert wise_live_mid({"providers": [ofx, odd]}) is None  # two that disagree prove nothing


@respx.mock
async def test_countries_sharing_a_currency_share_one_request(no_sleep):
    route = respx.get(API).mock(return_value=httpx.Response(200, json=fixture("INR")))
    wise, http = WiseAdapter(), PoliteClient(sleep=no_sleep)
    twin = QuoteRequest("us-np", "USD", "INR", 500.0, DeliveryMethod.BANK_DEPOSIT)
    for r in (req(), twin):
        await wise.fetch_quote(http, wise.strategies[0], r)
    assert route.call_count == 1 and set(wise.answers) == {req(), twin}
    assert wise.answers[req()] is wise.answers[twin]  # one object, so one archived copy


@respx.mock
async def test_a_pair_that_fails_is_not_asked_again_for_the_next_country_and_waits_its_turn(no_sleep):
    route = respx.get(API).mock(return_value=httpx.Response(500))
    wise, http = WiseAdapter(), PoliteClient(sleep=no_sleep)
    twin = QuoteRequest("us-np", "USD", "INR", 500.0, DeliveryMethod.BANK_DEPOSIT)
    for r in (req(), twin):
        with pytest.raises(AdapterError):
            await wise.fetch_quote(http, wise.strategies[0], r)
    assert route.call_count == 3 and wise.asked == {"us-in", "us-np"}


def test_a_run_asks_for_due_routes_longest_wait_first_within_the_limit(monkeypatch):
    now = datetime.now(UTC)
    def r(c, ccy, **kw):
        return RouteConfig("US", "USD", c, ccy, 2, (DeliveryMethod.BANK_DEPOSIT,), **kw)
    routes = [r("AA", "AAA"), r("BB", "BBB", amounts=(500,), refresh_every_s=72000),
              r("CC", "CCC", amounts=(500,)), r("DD", "AAA")]
    monkeypatch.setattr(wise_module, "ROUTES_BY_ID", {x.id: x for x in routes})
    asked = {"us-aa": (now - timedelta(hours=6)).isoformat(), "us-bb": (now - timedelta(hours=7)).isoformat()}
    a = WiseAdapter()
    a.plan(asked, now)
    assert a.due == {"us-aa", "us-cc", "us-dd"}  # bb was asked under 20 hours ago
    monkeypatch.setattr(wise_module, "WISE_MAX_REQUESTS_PER_RUN", 5)
    a.plan(asked, now)
    assert a.due == {"us-cc"}  # never asked before, so ahead of aa; dd's five don't fit
    routes[2] = r("CC", "CCC", amounts=(500,), refresh_every_s=72000)
    monkeypatch.setattr(wise_module, "ROUTES_BY_ID", {x.id: x for x in routes})
    a.plan(asked, now)
    assert a.due == {"us-aa", "us-dd"}  # the every-run routes come before a once-a-day one
    # Tier 4 (D327) never pushes back an older route, even one asked more recently.
    new = RouteConfig("DE", "EUR", "BB", "BBB", 4, (DeliveryMethod.BANK_DEPOSIT,), amounts=(500,), refresh_every_s=72000)
    old = r("BB", "BBB", amounts=(500,), refresh_every_s=72000)
    monkeypatch.setattr(wise_module, "ROUTES_BY_ID", {x.id: x for x in (new, old)})
    monkeypatch.setattr(wise_module, "WISE_MAX_REQUESTS_PER_RUN", 1)
    a.plan({"us-bb": (now - timedelta(hours=21)).isoformat()}, now)
    assert a.due == {"us-bb"}


@respx.mock
async def test_the_new_senders_are_named_and_others_are_not():
    """Wise answers with no price for rupees or baht unless it's told where they start (D356)."""
    seen = respx.get(API).mock(return_value=httpx.Response(200, json={}))
    a, http = WiseAdapter(), PoliteClient()
    http.set_min_delay("api.wise.com", 0)
    for route in ("in-us", "th-us", "us-in"):
        r = ROUTES_BY_ID[route]
        await a.fetch_quote(http, Strategy.JSON_ENDPOINT, QuoteRequest(
            route_id=route, send_currency=r.send_currency, receive_currency=r.receive_currency,
            send_amount=r.amounts[0], delivery_method=DeliveryMethod.BANK_DEPOSIT))
    await http.aclose()
    assert [c.request.url.params.get("sourceCountry") for c in seen.calls] == ["IN", "TH", None]
