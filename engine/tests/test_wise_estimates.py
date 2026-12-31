"""Other providers' prices read from Wise's answers (D211). No request of their own."""

import json
from datetime import UTC, datetime, timedelta

import pytest

from remitbridge_engine import cli, runner
from remitbridge_engine.adapters.wise import API, WiseAdapter
from remitbridge_engine.adapters.wise_estimates import estimate_adapters
from remitbridge_engine.archive import LocalArchive
from remitbridge_engine.http import PoliteClient
from remitbridge_engine.models import DeliveryMethod, QuoteRequest, RawResponse
from remitbridge_engine.store import LocalStore

from .conftest import mid

REQ = QuoteRequest("us-in", "USD", "INR", 500.0, DeliveryMethod.BANK_DEPOSIT)


def provider(alias, fee, rate, *, hours=1, source="US", target="IN", is_mid=False):
    return {"alias": alias, "quotes": [{
        "dateCollected": (datetime.now(UTC) - timedelta(hours=hours)).isoformat(),
        "deliveryEstimation": {"duration": None, "providerGivesEstimate": True},
        "fee": fee, "rate": rate, "receivedAmount": round((500 - fee) * rate, 2),
        "isConsideredMidMarketRate": is_mid, "sourceCountry": source, "targetCountry": target,
    }]}


def wise_with(*others):
    wise = WiseAdapter()
    body = {"sourceCurrency": "USD", "targetCurrency": "INR", "amount": 500.0, "amountType": "SEND",
            "providers": [provider("wise", 9.18, 95.95, source=None, target=None, is_mid=True), *others]}
    wise.answers[REQ] = RawResponse(json.dumps(body).encode(), "application/json", API, archive_path="local:wise")
    return wise


def adapter(wise, provider_id):
    return next(a for a in estimate_adapters(wise) if a.meta.provider_id == provider_id)


async def read(a):
    [req] = a.requests()
    return a.parse(await a.fetch_quote(None, a.strategies[0], req), req)


async def test_reads_the_provider_under_our_id():
    q = await read(adapter(wise_with(provider("world-remit", 0.99, 95.6)), "worldremit"))
    assert (q.fee, q.offered_rate, q.delivery_time) == (0.99, 95.6, None)


async def test_a_rate_better_than_mid_market_is_refused():
    with pytest.raises(ValueError, match="first-transfer"):
        await read(adapter(wise_with(provider("xoom", 0, 96.1)), "xoom"))


def test_a_bank_read_last_week_still_counts_and_one_read_before_that_does_not():
    assert adapter(wise_with(provider("chase", 5, 92.9, hours=7 * 24)), "chase").requests() == [REQ]
    assert adapter(wise_with(provider("chase", 5, 92.9, hours=11 * 24)), "chase").requests() == []


async def test_a_rate_equal_to_mid_market_but_for_rounding_is_kept():
    assert (await read(adapter(wise_with(provider("western-union", 0, 95.9501)), "western-union"))).offered_rate == 95.9501


async def test_two_prices_for_one_country_are_not_guessed_between():
    p = provider("xoom", 1, 95.0)
    p["quotes"] *= 2
    with pytest.raises(ValueError, match="found 2"):
        await read(adapter(wise_with(p), "xoom"))


@pytest.mark.parametrize("p", [
    provider("xoom", 1, 95.0, hours=49), provider("xoom", 1, 95.0, target="NP"),
    provider("xoom", 1, 95.0, source="GB"), provider("remitly", 1, 95.0),
])
def test_old_foreign_or_missing_prices_are_not_asked_for(p):
    assert adapter(wise_with(p), "xoom").requests() == []


def use_daily_rate(monkeypatch, rate):
    async def rates(base, quotes, **_):
        return {q: mid(q, rate) for q in quotes}
    monkeypatch.setattr(runner, "fetch_mid_market", rates)


def env(tmp_path, no_sleep):
    return LocalStore(tmp_path / "s.json"), LocalArchive(tmp_path / "a"), PoliteClient(sleep=no_sleep)


async def test_a_run_publishes_them_labelled_and_not_again_the_same_morning(tmp_path, monkeypatch, no_sleep):
    use_daily_rate(monkeypatch, 95.95)
    e = store, *_ = env(tmp_path, no_sleep)
    wise = wise_with(provider("western-union", 0, 95.3), provider("chase", 5, 92.9, hours=30))
    reports = await cli._run_estimates(wise, *e)
    assert [r.published for r in reports] == [1, 1]
    rows = list(store.data["quotes"].values())
    assert {(r["provider_id"], r["source"]) for r in rows} == {
        ("western-union", "Wise estimate"), ("chase", "Wise estimate")}
    assert await cli._run_estimates(wise, *e) == []


async def test_a_daily_rate_behind_the_live_one_no_longer_empties_the_route(tmp_path, monkeypatch, no_sleep):
    use_daily_rate(monkeypatch, 95.35)  # 0.6% off Wise's 95.95, as India was on 2026-12-28
    e = store, *_ = env(tmp_path, no_sleep)
    [report] = await cli._run_estimates(wise_with(provider("xoom", 0, 95.0)), *e)
    assert report.published == 1
    [row] = store.data["quotes"].values()
    assert (row["mid_market_rate"], row["mid_market_source"]) == (95.95, "Wise")
    assert row["markup_pct"] == pytest.approx((95.95 - 95.0) / 95.95 * 100)


async def test_a_live_rate_no_daily_source_backs_up_is_refused(tmp_path, monkeypatch, no_sleep):
    use_daily_rate(monkeypatch, 93.0)  # over 3% off
    e = store, *_ = env(tmp_path, no_sleep)
    [report] = await cli._run_estimates(wise_with(provider("xoom", 0, 95.0)), *e)
    assert report.published == 0 and report.error_class == "fx_unavailable"
    assert store.data["quotes"] == {}


def found(alias, name, kind="bank", **kw):
    return {**provider(alias, 1, 95.0, **kw), "name": name, "type": kind}


def test_providers_wise_adds_are_picked_up_and_never_doubled():
    wise = wise_with(
        found("citi", "Citi"), found("money-gram", "MoneyGram", "moneyTransferProvider"),
        found("some-bank", "No country given", source=None), found("average", "Average", "benchmark"),
    )
    new = [a for a in estimate_adapters(wise, {"moneygram": "moneygram"}) if not a.listed]
    assert [(a.meta.provider_id, a.meta.provider_type) for a in new] == [
        ("citi", "bank"), ("moneygram", "mto"), ("some-bank", "bank")]
    assert [bool(a.requests()) for a in new] == [True, True, False]


async def test_a_new_provider_gets_its_row_before_its_prices(tmp_path, monkeypatch, no_sleep):
    use_daily_rate(monkeypatch, 95.95)
    e = store, *_ = env(tmp_path, no_sleep)
    await cli._run_estimates(wise_with(found("citi", "Citi")), *e)
    assert await store.providers() == {"citi": "Citi"}
    assert [r["provider_id"] for r in store.data["quotes"].values()] == ["citi"]


async def test_nothing_is_saved_until_the_migration_has_run(tmp_path, no_sleep):
    store = LocalStore(tmp_path / "s.json")

    async def no():
        return False
    store.takes_wise_estimates = no
    wise = wise_with(provider("western-union", 0, 95.3))
    assert await cli._run_estimates(wise, store, None, PoliteClient(sleep=no_sleep)) == []
    assert store.data["quotes"] == {}


async def test_an_estimate_points_at_wises_archived_answer():
    a = adapter(wise_with(provider("ofx", 0.99, 95.6)), "ofx")
    raw = await a.fetch_quote(None, a.strategies[0], a.requests()[0])
    assert raw.archive_path == "local:wise"


def test_a_new_euro_country_needs_the_provider_to_name_it():
    """OFX taking euros doesn't mean it takes them from Malta (D327)."""
    wise = WiseAdapter()
    for route, currency in (("de-ph", "EUR"), ("mt-ph", "EUR")):
        body = {"sourceCurrency": currency, "providers": [provider("ofx", 0, 60, source=None, target=None)]}
        wise.answers[QuoteRequest(route, currency, "PHP", 500.0, DeliveryMethod.BANK_DEPOSIT)] = RawResponse(
            json.dumps(body).encode(), "application/json", API)
    assert [r.route_id for r in adapter(wise, "ofx").requests()] == ["de-ph"]
