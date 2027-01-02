"""The route list itself, and a run whose database is behind the code (D315)."""

import re
from pathlib import Path

from remitbridge_engine import config as C
from remitbridge_engine.adapters.instarem import InstaremAdapter
from remitbridge_engine.cli import drop_unknown_routes

ROOT = Path(__file__).resolve().parents[2]


def test_the_app_and_the_migrations_have_every_main_route():
    app = (ROOT / "mobile/src/lib/routes.ts").read_text()
    sql = "".join(p.read_text() for p in (ROOT / "supabase/migrations").glob("*.sql"))
    main = [r for r in C.ALL_ROUTES if r.tier < 4]
    assert len({r.id for r in main}) == len(main) == app.count("    id: '") + app.count("{ id: '")
    for r in main:
        line = next(x for x in app.splitlines() if f"id: '{r.id}'" in x)
        assert ("amounts: LIGHT" in line) == (r.amounts == (500, 2000))
        assert f"('{r.id}', '{r.send_country}', '{r.send_currency}', '{r.receive_country}', '{r.receive_currency}'" in sql


def test_the_app_and_the_migration_have_the_same_tier_4_lines():
    """The lists are written three times: here, in the app and in the migration (D327)."""
    app = (ROOT / "mobile/src/lib/routes.ts").read_text()
    sql = (ROOT / "supabase/migrations/20261231010000_every_wise_route.sql").read_text()
    world = C._WORLD.removesuffix(C._EURO).strip()
    assert f"const EURO = '{C._EURO}'" in app and C._EURO in sql
    for text in (app, sql):
        assert world in re.sub(r"['`]\s*(\+|\|\|)\s*['`]", "", text)
    lines = app[app.index("const TIER4:"):app.index("const AMOUNTS_IN")]
    ours = [(s.replace(C._EURO, "${EURO}"), "WORLD" if r == C._WORLD else r.replace(C._EURO, "${EURO}")) for s, r in C._TIER4]
    assert re.findall(r"\['?`?([^'`]+)['`], ['`]?([^'`\]]+)['`]?\],", lines) == ours
    for s, r in ours:
        s, r = (x.replace("${EURO}", "<EURO>").replace("WORLD", "<WORLD>") for x in (s, r))
        assert f"('{s}', '{r}')" in sql
    amounts = dict(re.findall(r"([A-Z]{3}): \[(\d+)\]", app))
    assert {c: (int(a),) for c, a in amounts.items()} == C._AMOUNTS


def test_the_app_and_the_migration_skip_the_same_pairs_in_tier_5():
    """Tier 5 is every pair left over, so only what's left out is written three times (D356)."""
    app = (ROOT / "mobile/src/lib/routes.ts").read_text()
    sql = (ROOT / "supabase/migrations/20270102000000_every_pair.sql").read_text()
    block = app[app.index("const NOT_PRICED"):app.index("function tier5")]
    assert dict(re.findall(r"([A-Z]{3}): '([A-Z ]+)'", block)) == C._NOT_PRICED
    assert dict(re.findall(r"\('([A-Z]{3})', '([A-Z]{2}(?: [A-Z]{2})*)'\)", sql[:sql.index("senders as")])) == C._NOT_PRICED
    senders = (ROOT / "mobile/src/lib/countries.ts").read_text().split("export const RECEIVING")[0]
    for c in C._NEW_SENDERS.split():
        assert f"code: '{c}'" in senders and f"('{c}', '{C._TIER4_CURRENCY[c]}')" in sql
    assert all(len(r.amounts) == 1 for r in C.TIER5_ROUTES)


def test_tier_4_has_no_repeats_and_no_same_currency_pairs():
    assert len(C.ROUTES_BY_ID) == len(C.ALL_ROUTES)
    assert all(r.send_currency != r.receive_currency for r in C.TIER4_ROUTES + C.TIER5_ROUTES)


def test_instarem_is_only_asked_about_sending_from_the_us():
    assert {s.route_id[:3] for s in InstaremAdapter().corridors()} == {"us-"}


def test_a_route_the_database_lacks_waits(monkeypatch):
    routes = {"us-in": C.ROUTES_BY_ID["us-in"], "gb-in": C.ROUTES_BY_ID["gb-in"]}
    monkeypatch.setattr(C, "ROUTES_BY_ID", routes)
    assert drop_unknown_routes(None) == []
    assert drop_unknown_routes({"us-in", "us-mx"}) == ["gb-in"]
    assert set(routes) == {"us-in"}
