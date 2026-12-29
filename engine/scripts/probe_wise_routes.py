"""Which country pairs can we price? One request per currency pair, before adding routes.

    uv run python scripts/probe_wise_routes.py CA-IN CA-PH GB-IN DE-TR ...

For each pair it asks Wise's Comparison API for one amount and both mid-market sources for
the rate, then prints which providers answered and whether the rates agree, so a route is
added only when the engine could really publish a price on it. Same manners as a run: one
request at a time, five seconds apart, and it stops at the first 403 or 429.

It publishes and saves nothing.
"""

from __future__ import annotations

import asyncio
import json
import sys

from remitbridge_engine.adapters.wise import API
from remitbridge_engine.fx import FxUnavailable, fetch_mid_market
from remitbridge_engine.http import AdapterError, PoliteClient
from remitbridge_engine.models import ErrorClass

EURO = [
    "AT", "BE", "BG", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR",
    "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK",
]
CURRENCY = {c: "EUR" for c in EURO} | {c: "XOF" for c in ["BF", "BJ", "CI", "ML", "NE", "SN", "TG"]} | {
    "US": "USD", "CA": "CAD", "GB": "GBP", "AU": "AUD", "NZ": "NZD", "AE": "AED", "SA": "SAR", "SG": "SGD", "HK": "HKD", "JP": "JPY",
    "CH": "CHF", "SE": "SEK", "NO": "NOK", "DK": "DKK", "PL": "PLN", "RO": "RON", "CZ": "CZK", "HU": "HUF", "TR": "TRY", "IL": "ILS",
    "GE": "GEL", "IN": "INR", "PK": "PKR", "BD": "BDT", "NP": "NPR", "LK": "LKR", "PH": "PHP", "VN": "VND", "ID": "IDR", "TH": "THB",
    "MY": "MYR", "CN": "CNY", "KR": "KRW", "FJ": "FJD", "MX": "MXN", "GT": "GTQ", "HN": "HNL", "DO": "DOP", "CR": "CRC", "CO": "COP",
    "PE": "PEN", "BR": "BRL", "AR": "ARS", "CL": "CLP", "UY": "UYU", "PY": "PYG", "BO": "BOB", "JM": "JMD", "HT": "HTG", "NI": "NIO",
    "MA": "MAD", "TN": "TND", "EG": "EGP", "NG": "NGN", "GH": "GHS", "KE": "KES", "UG": "UGX", "TZ": "TZS", "ZM": "ZMW", "ZA": "ZAR",
    "ET": "ETB", "RW": "RWF", "BW": "BWP", "UA": "UAH", "RS": "RSD", "AL": "ALL", "JO": "JOD",
}
AMOUNT = 500


async def main(pairs: list[str]) -> int:
    routes = [tuple(p.upper().split("-")) for p in pairs]
    unknown = sorted({c for r in routes for c in r if c not in CURRENCY})
    if unknown:
        print(f"no currency listed here for {unknown}", file=sys.stderr)
        return 2
    wanted = sorted({(CURRENCY[a], CURRENCY[b]) for a, b in routes})
    mids = {}
    for base in sorted({b for b, _ in wanted}):
        rates = await fetch_mid_market(base, [q for b, q in wanted if b == base])
        mids |= {(base, q): r for q, r in rates.items()}

    http = PoliteClient()
    http.set_min_delay("api.wise.com", 5.0)
    answers: dict[tuple[str, str], dict | str] = {}
    try:
        for pair in wanted:
            try:
                r = await http.get(API, params={
                    "sourceCurrency": pair[0], "targetCurrency": pair[1], "sendAmount": str(AMOUNT)})
                print(f"asked {len(answers) + 1} of {len(wanted)}", file=sys.stderr, flush=True)
                answers[pair] = r.json() if r.status_code == 200 else f"HTTP {r.status_code}"
            except AdapterError as e:
                answers[pair] = str(e)
                if e.error_class == ErrorClass.BLOCKED:
                    print(f"stopped: {e}", file=sys.stderr)
                    break
            except json.JSONDecodeError:
                answers[pair] = "not JSON"
    finally:
        await http.aclose()

    for send, receive in routes:
        pair = (CURRENCY[send], CURRENCY[receive])
        a, mid = answers.get(pair, "not asked"), mids[pair]
        fx = "HELD" if isinstance(mid, FxUnavailable) else "ok"
        if isinstance(a, str):
            print(f"{send}-{receive} {'>'.join(pair)}: {a} | fx {fx}")
            continue
        named = [
            p["alias"] for p in a.get("providers", [])
            if any(q.get("sourceCountry") in (None, send) and q.get("targetCountry") in (None, receive)
                   for q in p.get("quotes", []))
        ]
        print(f"{send}-{receive} {'>'.join(pair)}: wise {'yes' if 'wise' in named else 'NO'} | "
              f"fx {fx} | {len(named)} providers: {', '.join(named)}")
        if fx == "HELD":
            print(f"    {mid}")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main(sys.argv[1:])))
