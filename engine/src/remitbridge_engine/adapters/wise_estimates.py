"""Other providers' prices as Wise's Comparison API estimates them (DECISIONS.md D211).

Wise reads each provider's advertised rate and fee about once an hour, works out the markup,
and applies it to the mid-market rate of the moment. These are Wise's estimates, not prices
the providers gave us, so they carry their own source, "Wise estimate", which the app shows
beside the check time.

No request is made here. The Wise adapter's answers already hold every provider, so these
adapters read what it fetched earlier in the same run. The whole answer is archived by the
Wise adapter, and each price here points at that copy.

Wise doesn't say when a rate is a first-transfer offer. A rate better than mid-market almost
always is one, so it is refused rather than ranked as if everyone could get it.

An estimate is only as good as the mid-market rate Wise builds it on, so it is measured
against that same rate, and only while a daily source is within LIVE_MID_MAX_GAP_PCT of it
(D314). Further off (Nigeria, 3% on 2026-12-23), every estimate is refused.
"""

from __future__ import annotations

import hashlib
import json
import re
from datetime import UTC, datetime, timedelta

from .. import config as C
from ..fx import wise_live_mid
from ..http import PoliteClient
from ..models import ParsedQuote, QuoteRequest, RawResponse, Source, Strategy
from .base import Adapter, AdapterMeta, RouteSupport
from .wise import WiseAdapter, _delivery

# Our provider id, Wise's alias for it, the name, the type. Any other provider in Wise's
# answers is picked up on its own (see estimate_adapters).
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
# Wise's own type -> ours. Anything else in an answer isn't a provider people can use.
TYPES = {"bank": "bank", "moneyTransferProvider": "mto"}


class WiseEstimateAdapter(Adapter):
    source = Source.WISE_ESTIMATE
    strategies = (Strategy.JSON_ENDPOINT,)
    needs_live_mid = True

    def __init__(self, wise: WiseAdapter, provider_id: str, alias: str, name: str, kind: str,
                 *, listed: bool = True, routes: set[str] | None = None) -> None:
        self.wise = wise
        self.alias = alias
        self.listed = listed  # False: found in an answer, not in PROVIDERS
        self.routes = routes  # the routes to save this run; None means all of them
        self.meta = AdapterMeta(
            adapter_id=f"wise-estimate-{provider_id}",
            provider_id=provider_id,
            provider_name=name,
            provider_type=kind,
            website="",  # nothing is requested
            version="2",
            maintainer="angad",
            last_verified="2026-12-23",
            robots_note="n/a: read from the Wise adapter's answers",
            terms_note="Wise's permission for the Comparison API (D91); the provider's site is never visited",
        )

    def corridors(self) -> list[RouteSupport]:
        return self.wise.corridors()

    def requests(self) -> list[QuoteRequest]:
        """What Wise's answers from this run hold for this provider and is still recent."""
        return [req for req, raw in self.wise.answers.items()
                if (self.routes is None or req.route_id in self.routes) and self._recent(raw.body, req)]

    def _quotes(self, body: bytes, req: QuoteRequest) -> list[dict]:
        """This provider's quotes for the route's own two countries. A listed provider may leave
        the sending country out; one we haven't looked at has to name it, so a bank from
        another country that shares the currency can't slip in. The euro countries added in
        D327 and D356 need it named by everyone: OFX or Xoom taking euros doesn't mean from Malta."""
        route = C.ROUTES_BY_ID[req.route_id]
        named = not self.listed or (route.tier >= 4 and route.send_currency == "EUR"
                                    and route.send_country not in C.EURO_SENDERS_FIRST)
        senders = (route.send_country,) if named else (None, route.send_country)
        return [
            q
            for p in json.loads(body).get("providers", []) if p.get("alias") == self.alias
            for q in p.get("quotes", [])
            if q.get("sourceCountry") in senders and q.get("targetCountry") in (None, route.receive_country)
        ]

    def _recent(self, body: bytes, req: QuoteRequest) -> bool:
        limit = timedelta(seconds=C.WISE_ESTIMATE_MAX_AGE_S.get(
            self.meta.provider_type, C.DROP_FROM_RANKINGS_AFTER_S))
        return any(datetime.now(UTC) - datetime.fromisoformat(q["dateCollected"]) < limit
                   for q in self._quotes(body, req))

    async def fetch_quote(self, http: PoliteClient, strategy: Strategy, req: QuoteRequest) -> RawResponse:
        answer = self.wise.answers[req]
        d = json.loads(answer.body)
        part = {
            "sourceCurrency": d.get("sourceCurrency"), "targetCurrency": d.get("targetCurrency"),
            "amount": d.get("amount"), "amountType": d.get("amountType"), "alias": self.alias,
            "estimatedAt": datetime.now(UTC).isoformat(),
            "quotes": self._quotes(answer.body, req), "midMarketRate": wise_live_mid(d),
        }
        return RawResponse(json.dumps(part).encode(), "application/json", answer.url, 200, strategy, answer.archive_path)

    def live_mid(self, raw: RawResponse) -> float | None:
        return json.loads(raw.body)["midMarketRate"]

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
        if rate > mid * 1.0001:  # past rounding: a provider at the mid-market rate itself is fine
            raise ValueError(f"{self.alias} {req.route_id}: {rate} beats mid-market {mid}, "
                             "so it's probably a first-transfer offer Wise doesn't label")
        return ParsedQuote(
            send_amount=req.send_amount,
            fee=float(q["fee"]),
            offered_rate=rate,
            amount_received=float(q["receivedAmount"]),
            delivery_time=_delivery(q.get("deliveryEstimation") or {}),
            # When Wise worked this price out, which is when we asked: the rate is its live
            # mid-market rate less the provider's markup. When it read that markup
            # (dateCollected) is in the archived answer.
            captured_at=datetime.fromisoformat(d["estimatedAt"]),
            source_url=raw.url,
        )

    def fingerprint(self, raw: RawResponse) -> str | None:
        """Field names only: Wise fills or leaves null the same fields from route to route."""
        names = sorted({k for q in json.loads(raw.body)["quotes"] for k in q})
        return hashlib.sha256(",".join(names).encode()).hexdigest()[:16]


def name_key(name: str) -> str:
    """'Money Gram' and 'MoneyGram' are one provider."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def estimate_adapters(
    wise: WiseAdapter, known: dict[str, str] | None = None, routes: set[str] | None = None
) -> list[WiseEstimateAdapter]:
    """One adapter per provider in this run's answers, the listed ones first.

    `known` maps the name_key of each provider we already have to its id, so one Wise calls
    by another alias joins its existing entry instead of appearing twice.
    """
    out = [WiseEstimateAdapter(wise, *p, routes=routes) for p in PROVIDERS]
    taken = {a.alias for a in out} | {"wise"}
    ids = {a.meta.provider_id for a in out} | {"wise"}
    for body in {raw.body for raw in wise.answers.values()}:
        for p in json.loads(body).get("providers", []):
            alias, name, kind = p.get("alias"), p.get("name"), TYPES.get(p.get("type"))
            if not alias or not name or not kind or alias in taken:
                continue
            taken.add(alias)
            provider_id = (known or {}).get(name_key(name), alias)
            if provider_id in ids:
                continue
            ids.add(provider_id)
            out.append(WiseEstimateAdapter(wise, provider_id, alias, name, kind, listed=False, routes=routes))
    return out
