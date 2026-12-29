"""The route list itself, and a run whose database is behind the code (D315)."""

from pathlib import Path

from remitbridge_engine import config as C
from remitbridge_engine.adapters.instarem import InstaremAdapter
from remitbridge_engine.cli import drop_unknown_routes

ROOT = Path(__file__).resolve().parents[2]


def test_the_app_and_the_migrations_have_every_route():
    app = (ROOT / "mobile/src/lib/routes.ts").read_text()
    sql = "".join(p.read_text() for p in (ROOT / "supabase/migrations").glob("*.sql"))
    assert len({r.id for r in C.ALL_ROUTES}) == len(C.ALL_ROUTES) == app.count("    id: '") + app.count("{ id: '")
    for r in C.ALL_ROUTES:
        line = next(x for x in app.splitlines() if f"id: '{r.id}'" in x)
        assert ("amounts: LIGHT" in line) == (r.amounts == (500, 2000))
        assert f"('{r.id}', '{r.send_country}', '{r.send_currency}', '{r.receive_country}', '{r.receive_currency}'" in sql


def test_instarem_is_only_asked_about_sending_from_the_us():
    assert {s.route_id[:3] for s in InstaremAdapter().corridors()} == {"us-"}


def test_a_route_the_database_lacks_waits(monkeypatch):
    routes = {"us-in": C.ROUTES_BY_ID["us-in"], "gb-in": C.ROUTES_BY_ID["gb-in"]}
    monkeypatch.setattr(C, "ROUTES_BY_ID", routes)
    assert drop_unknown_routes(None) == []
    assert drop_unknown_routes({"us-in", "us-mx"}) == ["gb-in"]
    assert set(routes) == {"us-in"}
