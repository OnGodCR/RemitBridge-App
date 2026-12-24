"""Other providers' prices as Wise's Comparison API estimates them (DECISIONS.md D211).

Wise reads each provider's advertised rate and fee about once an hour, works out the markup,
and applies it to the mid-market rate of the moment. These are Wise's estimates, not prices
the providers gave us, so they carry their own source, "Wise estimate", which the app shows
beside the check time.

No request is made here. The Wise adapter's answers already hold every provider, so these
adapters read what it fetched earlier in the same run. The whole answer is archived by the
Wise adapter; each price here also archives the part it was read from.

Wise doesn't say when a rate is a first-transfer offer. A rate better than mid-market almost
always is one, so it is refused rather than ranked as if everyone could get it.

An estimate is only as good as the mid-market rate Wise builds it on. Where that is further
from our cross-checked rate than two sources may be (Nigeria, 3% on 2026-12-23), every
estimate is off by the same amount and is refused.
"""

from __future__ import annotations

import hashlib
import json
from datetime import UTC, datetime, timedelta

from .. import config as C
from ..http import PoliteClient
from ..models import ParsedQuote, QuoteRequest, RawResponse, Source, Strategy
from .base import Adapter, AdapterMeta, RouteSupport
from .wise import WiseAdapter, _delivery

# Our provider id, Wise's alias for it, the name, the type.
PROVIDERS: tuple[tuple[str, str, str, str], ...] = (
    ("remitly", "remitly", "Remitly", "mto"),
    ("western-union", "western-union", "Western Union", "mto"),
    ("xoom", "xoom", "Xoom", "mto"),
    ("worldremit", "world-remit", "WorldRemit", "mto"),
    ("ofx", "ofx", "OFX", "fintech"),
    ("paypal", "paypal", "PayPal", "fintech"),
    ("wells-fargo", "wells-fargo", "Wells Fargo", "bank"),
    ("chase", "chase", "Chase", "bank"),
)


class WiseEstimateAdapter(Adapter):
    source = Source.WISE_ESTIMATE
    strategies = (Strategy.JSON_ENDPOINT,)

    def __init__(self, wise: WiseAdapter, provider_id: str, alias: str, name: str, kind: str) -> None:
        self.wise = wise
        self.alias = alias
        self.mids: dict[str, float] = {}  # our cross-checked rates by currency, set by the run
        self.meta = AdapterMeta(
            adapter_id=f"wise-estimate-{provider_id}",
            provider_id=provider_id,
            provider_name=name,
            provider_type=kind,
            website="",  # nothing is requested
            version="1",
            maintainer="angad",
            last_verified="2026-12-23",
            robots_note="n/a: read from the Wise adapter's answers",
            terms_note="Wise's permission for the Comparison API (D91); the provider's site is never visited",
        )

    def corridors(self) -> list[RouteSupport]:
        return self.wise.corridors()

    def requests(self) -> list[QuoteRequest]:
        """What Wise's answers from this run hold for this provider and is still recent."""
        return [req for req, (body, _) in self.wise.answers.items() if self._recent(body, req)]

    def _quotes(self, body: bytes, req: QuoteRequest) -> list[dict]:
        country = C.ROUTES_BY_ID[req.route_id].receive_country
        return [
            q
            for p in json.loads(body).get("providers", []) if p.get("alias") == self.alias
            for q in p.get("quotes", [])
            if q.get("sourceCountry") in (None, "US") and q.get("targetCountry") in (None, country)
        ]

    def _recent(self, body: bytes, req: QuoteRequest) -> bool:
        limit = timedelta(seconds=C.DROP_FROM_RANKINGS_AFTER_S)  # Compare drops it past this anyway
        return any(datetime.now(UTC) - datetime.fromisoformat(q["dateCollected"]) < limit
                   for q in self._quotes(body, req))

    async def fetch_quote(self, http: PoliteClient, strategy: Strategy, req: QuoteRequest) -> RawResponse:
        body, url = self.wise.answers[req]
        d = json.loads(body)
        part = {
            "sourceCurrency": d.get("sourceCurrency"), "targetCurrency": d.get("targetCurrency"),
            "amount": d.get("amount"), "amountType": d.get("amountType"), "alias": self.alias,
            "quotes": self._quotes(body, req), "midMarketRate": _wise_mid(d),
        }
        return RawResponse(json.dumps(part).encode(), "application/json", url, 200, strategy)

    def parse(self, raw: RawResponse, req: QuoteRequest) -> ParsedQuote:
        d = json.loads(raw.body)
        if (d["sourceCurrency"], d["targetCurrency"]) != (req.send_currency, req.receive_currency):
            raise ValueError("answered for a different pair than the one asked for")
        if float(d["amount"]) != req.send_amount or d["amountType"] != "SEND":
            raise ValueError("answered for a different amount than the one asked for")
        if len(d["quotes"]) != 1:
            raise ValueError(f"expected one {self.alias} quote for {req.route_id}, found {len(d['quotes'])}")
        [q] = d["quotes"]
        rate, mid = float(q["rate"]), d["midMarketRate"]
        if mid is None:
            raise ValueError("no mid-market rate in the answer to check the estimate against")
        ours = self.mids.get(req.receive_currency)
        if ours and abs(mid - ours) / ours * 100 > C.FX_MAX_DISAGREEMENT_PCT:
            raise ValueError(f"{self.alias} {req.route_id}: estimated from a mid-market rate of {mid}, "
                             f"too far from the cross-checked {ours}")
        if rate > mid:
            raise ValueError(f"{self.alias} {req.route_id}: {rate} beats mid-market {mid}, "
                             "so it's probably a first-transfer offer Wise doesn't label")
        return ParsedQuote(
            send_amount=req.send_amount,
            fee=float(q["fee"]),
            offered_rate=rate,
            amount_received=float(q["receivedAmount"]),
            delivery_time=_delivery(q.get("deliveryEstimation") or {}),
            captured_at=datetime.fromisoformat(q["dateCollected"]),
            source_url=raw.url,
        )

    def fingerprint(self, raw: RawResponse) -> str | None:
        """Field names only: Wise fills or leaves null the same fields from route to route."""
        names = sorted({k for q in json.loads(raw.body)["quotes"] for k in q})
        return hashlib.sha256(",".join(names).encode()).hexdigest()[:16]


def _wise_mid(d: dict) -> float | None:
    """Wise's own rate in the same answer, only while Wise calls it the mid-market rate."""
    rates = {
        float(q["rate"])
        for p in d.get("providers", []) if p.get("alias") == "wise"
        for q in p.get("quotes", []) if q.get("isConsideredMidMarketRate") is True
    }
    return rates.pop() if len(rates) == 1 else None


def estimate_adapters(wise: WiseAdapter) -> list[WiseEstimateAdapter]:
    return [WiseEstimateAdapter(wise, *p) for p in PROVIDERS]
