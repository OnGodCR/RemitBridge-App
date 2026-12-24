"""Other providers' prices read from Wise's answers (D211). No request of their own."""

import json
from datetime import UTC, datetime, timedelta

import pytest

from remitbridge_engine import cli
from remitbridge_engine.adapters.wise import API, WiseAdapter
from remitbridge_engine.adapters.wise_estimates import estimate_adapters
from remitbridge_engine.archive import LocalArchive
from remitbridge_engine.http import PoliteClient
from remitbridge_engine.models import DeliveryMethod, QuoteRequest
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
    wise.answers[REQ] = (json.dumps(body).encode(), API)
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


async def test_an_estimate_built_on_a_mid_market_rate_we_dont_agree_with_is_refused():
    a = adapter(wise_with(provider("xoom", 0, 95.0)), "xoom")
    a.mids = {"INR": 93.0}  # Wise's is 95.95
    with pytest.raises(ValueError, match="too far"):
        await read(a)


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


async def test_a_run_publishes_them_labelled_once_a_day(tmp_path, monkeypatch, no_sleep):
    async def rates(base, quotes):
        return {"INR": mid("INR", 95.95)}
    monkeypatch.setattr(cli, "fetch_mid_market", rates)
    store = LocalStore(tmp_path / "s.json")
    wise = wise_with(provider("western-union", 0, 95.3), provider("chase", 5, 92.9, hours=30))
    env = (store, LocalArchive(tmp_path / "a"), PoliteClient(sleep=no_sleep))
    reports = await cli._run_estimates(wise, *env)
    assert [r.published for r in reports] == [1, 1]
    rows = list(store.data["quotes"].values())
    assert {(r["provider_id"], r["source"]) for r in rows} == {
        ("western-union", "Wise estimate"), ("chase", "Wise estimate")}
    assert await cli._run_estimates(wise, *env) == []  # already done today


async def test_nothing_is_saved_until_the_migration_has_run(tmp_path, no_sleep):
    store = LocalStore(tmp_path / "s.json")

    async def no():
        return False
    store.takes_wise_estimates = no
    wise = wise_with(provider("western-union", 0, 95.3))
    assert await cli._run_estimates(wise, store, None, PoliteClient(sleep=no_sleep)) == []
    assert store.data["quotes"] == {}
