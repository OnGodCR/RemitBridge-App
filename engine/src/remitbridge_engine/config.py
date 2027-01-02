"""Engine configuration: routes, the amount grid, conduct limits and the publish-gate thresholds.

Every threshold here is a default chosen under DECISIONS.md D10 and recorded there with
its reasoning. Change a number here and its entry there together.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .models import DeliveryMethod

# The contact address is set once, with the operator's other public details, in
# site/site.config.json (DECISIONS.md D141); the site, the app and the functions read it too.
_SITE_CONFIG = Path(__file__).resolve().parents[3] / "site" / "site.config.json"
CONTACT_EMAIL: str = json.loads(_SITE_CONFIG.read_text(encoding="utf-8"))["CONTACT_EMAIL"]
USER_AGENT = f"RemitBridgeResearch/0.1 (+mailto:{CONTACT_EMAIL}; non-commercial price research)"


# PRD 9.11. Kept small on purpose: every amount multiplies request volume.
AMOUNT_GRID: tuple[int, ...] = (100, 200, 500, 1000, 2000)


@dataclass(frozen=True)
class RouteConfig:
    send_country: str
    send_currency: str
    receive_country: str
    receive_currency: str
    tier: int
    delivery_methods: tuple[DeliveryMethod, ...]
    # Lighter settings for a quieter route (D314): fewer amounts, the ones that fit the
    # sending currency (see _AMOUNTS), and Wise asked no more often than this. 0 means every run. Prices leave
    # Compare at 48 hours, so nothing above about 20 hours.
    amounts: tuple[int, ...] = AMOUNT_GRID
    refresh_every_s: int = 0

    @property
    def id(self) -> str:
        return f"{self.send_country}-{self.receive_country}".lower()


# PRD 6.1, Tier 1. All send from the United States.
TIER1_ROUTES: tuple[RouteConfig, ...] = (
    RouteConfig("US", "USD", "IN", "INR", 1, (DeliveryMethod.BANK_DEPOSIT, DeliveryMethod.UPI)),
    RouteConfig(
        "US", "USD", "MX", "MXN", 1,
        (DeliveryMethod.BANK_DEPOSIT, DeliveryMethod.CASH_PICKUP, DeliveryMethod.DEBIT_CARD),
    ),
    RouteConfig(
        "US", "USD", "PH", "PHP", 1,
        (DeliveryMethod.BANK_DEPOSIT, DeliveryMethod.CASH_PICKUP, DeliveryMethod.MOBILE_WALLET),
    ),
    RouteConfig(
        "US", "USD", "VN", "VND", 1,
        (DeliveryMethod.BANK_DEPOSIT, DeliveryMethod.CASH_PICKUP, DeliveryMethod.HOME_DELIVERY),
    ),
)

# Tier 2 (D158, 2026-10-11): every other country Wise or Instarem prices from the US, checked
# that day with one request per currency to each. Bank deposit only: that's all either quotes.
# Mirrors mobile/src/lib/routes.ts and supabase/migrations/20261011000000_wise_instarem_routes.sql.
_TIER2 = (
    ("CN", "CNY"), ("GT", "GTQ"), ("HN", "HNL"), ("DO", "DOP"), ("ET", "ETB"), ("KE", "KES"),
    ("NG", "NGN"), ("PK", "PKR"), ("BD", "BDT"), ("KR", "KRW"), ("UA", "UAH"), ("CO", "COP"),
    ("PE", "PEN"), ("NI", "NIO"), ("JM", "JMD"), ("HT", "HTG"), ("BR", "BRL"), ("GH", "GHS"),
    ("NP", "NPR"), ("LK", "LKR"), ("EG", "EGP"), ("UG", "UGX"),
)
TIER2_ROUTES: tuple[RouteConfig, ...] = tuple(
    RouteConfig("US", "USD", country, currency, 2, (DeliveryMethod.BANK_DEPOSIT,))
    for country, currency in _TIER2
)
# Tier 3 (D315, 2026-12-29): the other countries Wise prices from the US, then the most used
# routes from other sending countries, each checked that day with scripts/probe_wise_routes.py.
# Two amounts, once a day: about 200 requests to Wise spread over the day, and little storage.
_TIER3 = {
    ("US", "USD"): (
        ("CA", "CAD"), ("GB", "GBP"), ("AU", "AUD"), ("NZ", "NZD"), ("DE", "EUR"), ("FR", "EUR"),
        ("ES", "EUR"), ("IT", "EUR"), ("PT", "EUR"), ("IE", "EUR"), ("NL", "EUR"), ("GR", "EUR"),
        ("PL", "PLN"), ("RO", "RON"), ("CZ", "CZK"), ("HU", "HUF"), ("RS", "RSD"), ("AL", "ALL"),
        ("CH", "CHF"), ("SE", "SEK"), ("NO", "NOK"), ("DK", "DKK"), ("TR", "TRY"), ("GE", "GEL"),
        ("IL", "ILS"), ("AE", "AED"), ("JP", "JPY"), ("SG", "SGD"), ("HK", "HKD"), ("MY", "MYR"),
        ("TH", "THB"), ("ID", "IDR"), ("FJ", "FJD"), ("MA", "MAD"), ("TN", "TND"), ("ZA", "ZAR"),
        ("TZ", "TZS"), ("RW", "RWF"), ("ZM", "ZMW"), ("CR", "CRC"), ("AR", "ARS"), ("CL", "CLP"),
        ("UY", "UYU"), ("PY", "PYG"), ("BO", "BOB"),
    ),
    ("CA", "CAD"): (
        ("IN", "INR"), ("PH", "PHP"), ("PK", "PKR"), ("BD", "BDT"), ("CN", "CNY"), ("VN", "VND"),
        ("LK", "LKR"), ("NP", "NPR"), ("NG", "NGN"), ("KE", "KES"), ("JM", "JMD"), ("MX", "MXN"),
        ("CO", "COP"),
    ),
    ("GB", "GBP"): (
        ("IN", "INR"), ("PK", "PKR"), ("NG", "NGN"), ("BD", "BDT"), ("GH", "GHS"), ("KE", "KES"),
        ("UG", "UGX"), ("ZA", "ZAR"), ("PH", "PHP"), ("LK", "LKR"), ("NP", "NPR"), ("PL", "PLN"),
        ("RO", "RON"),
    ),
    ("AU", "AUD"): (
        ("IN", "INR"), ("PH", "PHP"), ("VN", "VND"), ("CN", "CNY"), ("NP", "NPR"), ("LK", "LKR"),
        ("PK", "PKR"), ("BD", "BDT"), ("ID", "IDR"),
    ),
    ("DE", "EUR"): (
        ("TR", "TRY"), ("PL", "PLN"), ("RO", "RON"), ("UA", "UAH"), ("IN", "INR"), ("VN", "VND"),
        ("NG", "NGN"), ("GH", "GHS"),
    ),
    ("ES", "EUR"): (
        ("CO", "COP"), ("PE", "PEN"), ("DO", "DOP"), ("BR", "BRL"), ("PK", "PKR"),
    ),
    ("IT", "EUR"): (
        ("BD", "BDT"), ("PH", "PHP"), ("LK", "LKR"), ("EG", "EGP"),
    ),
    ("FR", "EUR"): (
        ("MA", "MAD"),
    ),
    ("SG", "SGD"): (
        ("IN", "INR"), ("PH", "PHP"), ("ID", "IDR"), ("MY", "MYR"), ("BD", "BDT"), ("CN", "CNY"),
        ("VN", "VND"),
    ),
    ("NZ", "NZD"): (
        ("IN", "INR"), ("PH", "PHP"), ("FJ", "FJD"),
    ),
    ("HK", "HKD"): (
        ("PH", "PHP"),
    ),
}
TIER3_ROUTES: tuple[RouteConfig, ...] = tuple(
    RouteConfig(
        send, paid, country, currency, 3, (DeliveryMethod.BANK_DEPOSIT,),
        amounts=(500, 2000), refresh_every_s=20 * 60 * 60,
    )
    for (send, paid), receivers in _TIER3.items()
    for country, currency in receivers
)

# Tier 4 (D327, 2026-12-31): everything else Wise prices, one line per group of sending
# countries, then where they can send. The same lines are in mobile/src/lib/routes.ts, and
# tests/test_routes.py keeps the two alike. Countries that share a currency share one request,
# so the 21 euro countries cost what one does. A pair already in an earlier tier, or with the
# same currency on both sides, is skipped.
_EURO = "AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK"
_WORLD = (
    "US CA GB AU NZ IN MX PH VN CN GT HN DO ET KE PK BD KR UA CO PE NI JM HT BR GH NP LK EG UG PL RO CZ HU RS AL "
    "CH SE NO DK TR GE IL AE JP SG HK MY TH ID FJ MA TN ZA TZ RW ZM CR AR CL UY PY BO " + _EURO
)
# The euro countries people could already send from in D315.
EURO_SENDERS_FIRST = ("DE", "ES", "FR", "IT")
_TIER4: tuple[tuple[str, str], ...] = (
    ("US", "AM AO AZ BB BH BN BS CV DZ GM GN GY IS KG KH KW LA MN MU MV MW MZ NA OM PG QA SA SB SC SR TO TT VU WS " + _EURO),
    ("CA GB AU " + _EURO, _WORLD),
    ("SG", "US CA GB AU NZ JP HK KR TH LK NP PK CH " + _EURO),
    ("NZ", "US CA GB AU CN VN LK NP PK ID TH MY SG JP ZA KR " + _EURO),
    ("HK", "US CA GB AU NZ IN ID CN TH VN PK BD NP LK SG MY JP KR " + _EURO),
    ("CH", "US GB IN PH LK PK BD VN TH TR RS AL BR CO DO PE KE GH MA TN PL RO HU CZ UA " + _EURO),
    ("SE", "US GB NO DK IN PH TH VN PK BD LK KE ET UG GH TR PL RO RS " + _EURO),
    ("NO", "US GB SE DK IN PH TH VN PK LK KE ET UG GH TR PL RO " + _EURO),
    ("DK", "US GB SE NO IN PH TH VN PK LK KE UG GH TR PL RO " + _EURO),
    ("AE", "US CA GB AU IN PH PK BD NP LK EG KE UG ET GH ID TH VN CN MA ZA TR " + _EURO),
    ("JP", "US CA GB AU PH VN CN NP ID IN KR TH LK BD PK BR PE " + _EURO),
    ("MY", "US GB AU SG ID IN BD NP PH PK LK VN TH CN " + _EURO),
    ("PL", "US GB UA IN VN GE TR " + _EURO),
    ("RO", "US GB IN NP LK PH TR " + _EURO),
    ("CZ", "US GB UA VN IN PL PH " + _EURO),
    ("HU", "US GB UA IN VN RO RS " + _EURO),
    ("BR", "US GB CO BO PE PY AR IN CN JP " + _EURO),
    ("MX", "US CA GB GT HN CO IN " + _EURO),
    ("PH", "US CA GB AU IN SG JP AE " + _EURO),
)
_TIER4_CURRENCY: dict[str, str] = (
    dict.fromkeys(_EURO.split(), "EUR")
    | {r.receive_country: r.receive_currency for r in TIER1_ROUTES + TIER2_ROUTES + TIER3_ROUTES}
    | {
        "US": "USD", "AM": "AMD", "AO": "AOA", "AZ": "AZN", "BB": "BBD", "BH": "BHD", "BN": "BND",
        "BS": "BSD", "CV": "CVE", "DZ": "DZD", "GM": "GMD", "GN": "GNF", "GY": "GYD", "IS": "ISK",
        "KG": "KGS", "KH": "KHR", "KW": "KWD", "LA": "LAK", "MN": "MNT", "MU": "MUR", "MV": "MVR",
        "MW": "MWK", "MZ": "MZN", "NA": "NAD", "OM": "OMR", "PG": "PGK", "QA": "QAR", "SA": "SAR",
        "SB": "SBD", "SC": "SCR", "SR": "SRD", "TO": "TOP", "TT": "TTD", "VU": "VUV", "WS": "WST",
    }
)
# Amounts that mean something in the currency: 500 yen is about 3 dollars. Two for the
# currencies most people here send, one for the rest. Mirrors AMOUNTS_IN in routes.ts.
_AMOUNTS: dict[str, tuple[int, ...]] = {
    "HKD": (2000,), "AED": (2000,), "MYR": (2000,), "PLN": (2000,), "RON": (2000,), "BRL": (2000,),
    "SEK": (5000,), "NOK": (5000,), "DKK": (5000,), "MXN": (5000,), "CZK": (10000,),
    "PHP": (20000,), "JPY": (50000,), "HUF": (200000,),
    "ILS": (2000,), "TRY": (20000,), "THB": (20000,), "INR": (50000,), "CLP": (500000,), "IDR": (10000000,),
}


def _tier4() -> tuple[RouteConfig, ...]:
    seen = {r.id for r in TIER1_ROUTES + TIER2_ROUTES + TIER3_ROUTES}
    out = []
    for senders, receivers in _TIER4:
        for send in senders.split():
            for to in receivers.split():
                paid, got = _TIER4_CURRENCY[send], _TIER4_CURRENCY[to]
                if paid == got or f"{send}-{to}".lower() in seen:
                    continue
                out.append(RouteConfig(
                    send, paid, to, got, 4, (DeliveryMethod.BANK_DEPOSIT,),
                    amounts=_AMOUNTS.get(paid, (500, 2000)), refresh_every_s=20 * 60 * 60,
                ))
    return tuple(out)


TIER4_ROUTES = _tier4()

# Tier 5 (D356, 2027-01-02): every pair that's left. Each sending country, the six new ones
# included, to every country on the receiving side, less what Wise won't price from that
# currency. One amount, so a price is asked for about once a day and a half; Compare drops
# one after two days. Mirrored in routes.ts and the migration.
_NEW_SENDERS = "IN ID IL TR TH CL"
_NOT_PRICED: dict[str, str] = {
    "INR": "AO BO HT KE KW LA NP PG PK VN",
}


def _tier5() -> tuple[RouteConfig, ...]:
    seen = {r.id for r in TIER1_ROUTES + TIER2_ROUTES + TIER3_ROUTES + TIER4_ROUTES}
    senders = list(dict.fromkeys(r.send_country for r in TIER1_ROUTES + TIER3_ROUTES + TIER4_ROUTES))
    out = []
    for send in senders + _NEW_SENDERS.split():
        paid = _TIER4_CURRENCY[send]
        skip = _NOT_PRICED.get(paid, "").split()
        for to, got in _TIER4_CURRENCY.items():
            if paid == got or to in skip or f"{send}-{to}".lower() in seen:
                continue
            out.append(RouteConfig(
                send, paid, to, got, 5, (DeliveryMethod.BANK_DEPOSIT,),
                amounts=_AMOUNTS.get(paid, (500,))[:1], refresh_every_s=30 * 60 * 60,
            ))
    return tuple(out)


TIER5_ROUTES = _tier5()
ALL_ROUTES: tuple[RouteConfig, ...] = TIER1_ROUTES + TIER2_ROUTES + TIER3_ROUTES + TIER4_ROUTES + TIER5_ROUTES
ROUTES_BY_ID = {r.id: r for r in ALL_ROUTES}

# --- Conduct (PRD 9.12) --------------------------------------------------------------
MIN_DELAY_PER_DOMAIN_S = 3.0  # raised per adapter when robots.txt asks for more
REQUEST_TIMEOUT_S = 20.0
MAX_ATTEMPTS = 3  # transient errors only; 403/429 are never retried
BACKOFF_BASE_S = 2.0

# --- Circuit breaker (PRD 9.5) --------------------------------------------------------
BREAKER_FAILURE_THRESHOLD = 3  # consecutive failed runs before the adapter pauses
BREAKER_COOLDOWN_S = 6 * 60 * 60  # then one health check per cooldown

# --- Mid-market rates (PRD 9.7 check 3) -----------------------------------------------
FX_MAX_DISAGREEMENT_PCT = 0.5  # sources further apart than this hold the run
# Wise's answers carry its live mid-market rate, and its prices and estimates are worked out
# from that rate, so they are measured against it (D314). It has to be this close to at least
# one of the two daily sources. Wider than the limit above because a live rate moves away
# from a daily one between fixings and over weekends; Nigeria, 4.6% apart, is still refused.
LIVE_MID_MAX_GAP_PCT = 1.5
# Hand-checked prices have no age limit (Angad, 2026-12-23, D201): the newest reading stays
# up until a newer one replaces it, and a rate pairs with the newest fee on file however old.
# What an old reading does need is a mid-market rate from when it was read. Past
# MID_NOW_S the saved cross-checked rate nearest to the reading is used, from at most
# MID_WINDOW_S either side.
MID_NOW_S = 24 * 60 * 60
MID_WINDOW_S = 3 * 24 * 60 * 60

# --- Publish gate (PRD 9.7) ------------------------------------------------------------
# 1. Math: amount received vs (S - F) * Q - R. Providers round, so allow the larger of a
#    relative and an absolute tolerance in the receiving currency.
MATH_TOLERANCE_REL = 0.002
MATH_TOLERANCE_ABS = 1.0
# 2. Ranges. Markup may dip slightly below zero because the reference rate is a daily
#    one and the provider's is live; beyond that it has to be a labelled promotion.
MARKUP_MIN_PCT = -FX_MAX_DISAGREEMENT_PCT
MARKUP_MAX_PCT = 15.0
FEE_MAX_SHARE = 0.15  # a fee above 15% of the amount sent is held for review
# 4. Tier consistency: markup between neighbouring grid amounts.
TIER_MAX_MARKUP_JUMP_PCT = 3.0
# 5. Anomaly: against the median of this provider's recent published quotes.
ANOMALY_LOOKBACK_S = 7 * 24 * 60 * 60
ANOMALY_MAX_TOTAL_COST_MOVE_PCT = 2.0  # percentage points
# 6. Promo detection.
PROMO_KEYWORDS = (
    "first transfer",
    "first-transfer",
    "new customer",
    "promo",
    "promotional",
    "introductory",
    "special rate",
    "bonus rate",
    "welcome offer",
)

# --- Freshness (PRD 9.5) --------------------------------------------------------------
STALE_AFTER_S = 24 * 60 * 60
DROP_FROM_RANKINGS_AFTER_S = 48 * 60 * 60
# Wise's estimates of other providers (D211) are kept on every other run, about twice a day
# (D314; once a day before). Not on all four: the free database has 500 MB.
WISE_ESTIMATES_EVERY_S = 10 * 60 * 60
# How old Wise's reading of a provider's markup may be. Wise works the price out again from the
# live rate for every answer, but reads a bank's markup only about once a week (Chase was 6 days
# old, Wells Fargo 4, on 2026-12-29). Banks change theirs rarely; everyone else gets two days.
WISE_ESTIMATE_MAX_AGE_S = {"bank": 10 * 24 * 60 * 60}
# About 5.3 seconds each, so up to two hours. The busiest routes (asked every
# run) come first, then the 109 from D315, then tier 4, then tier 5, each by longest wait; what
# doesn't fit waits for the next run. GitHub usually starts two runs a day.
WISE_MAX_REQUESTS_PER_RUN = 1400
# Wise prices India and Thailand only when it's told that's where the money starts, and the
# other four new senders either way (checked 2027-01-02), so all six are named.
WISE_NAMES_SENDER = {"INR": "IN", "THB": "TH", "IDR": "ID", "ILS": "IL", "TRY": "TR", "CLP": "CL"}
