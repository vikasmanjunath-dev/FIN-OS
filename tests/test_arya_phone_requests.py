"""Backend requests from the Oct 17 phone work (PENDING U14 items 1, 2, 9, 10): chart precision, one midcap index, price time, honest empty MF list."""
import os
import sys

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pytest.importorskip("pandas")
pytest.importorskip("yfinance")
pytest.importorskip("fastapi")
from fastapi.testclient import TestClient  # noqa: E402
import importlib  # noqa: E402


@pytest.fixture(scope="module")
def arya():
    """Same isolation as test_chart_endpoint: arya-ai's module names clash with other backends, so import them for this module only."""
    before_mods, before_path = set(sys.modules), list(sys.path)
    sys.path.insert(0, os.path.join(ROOT, "services", "arya-ai"))
    try:
        if "ta" not in sys.modules:
            try:
                import ta  # noqa: F401
            except ImportError:
                from unittest.mock import MagicMock
                sys.modules["ta"] = MagicMock()
        for name in ("server", "config", "data", "db", "auth", "intelligence", "reports", "tts"):
            sys.modules.pop(name, None)
        yield importlib.import_module("server"), importlib.import_module("data.market"), importlib.import_module("config")
    finally:
        for name in set(sys.modules) - before_mods:
            sys.modules.pop(name, None)
        sys.path[:] = before_path


def test_chart_keeps_decimals_for_low_priced_series(arya):
    market = arya[1]
    assert market._px(84.12345) == 84.12
    assert market._px(2.34567) == 2.3457          # XRP-sized
    assert market._px(0.123456) == 0.1235
    assert market._px(0.0912) == 0.0912           # DOGE-sized: not flattened to 0.09
    assert market._px(0.538) == 0.538


def test_midcap_index_has_one_name_so_nse_row_is_not_duplicated(arya):
    cfg = arya[2]
    assert "NIFTY MIDCAP" not in cfg.INDEX_TICKERS
    assert list(cfg.INDEX_TICKERS.values()).count("^NSEMDCP50") == 1
    assert "NIFTY MIDCAP 50" in cfg.INDEX_TICKERS


def test_quote_carries_the_published_price_time_not_the_call_time(arya, monkeypatch):
    market = arya[1]
    payload = {"info": {"companyName": "X"}, "priceInfo": {"lastPrice": 10.5}, "metadata": {"lastUpdateTime": "21-Nov-2026 15:30:00"}}
    monkeypatch.setattr(market._nse, "get", lambda *a, **k: payload)
    q = market._quote_from_nse("X")
    assert q and q["price_time"] == "21-Nov-2026 15:30:00"


def test_mf_search_says_not_loaded_instead_of_empty(arya, monkeypatch):
    server, market, _ = arya
    monkeypatch.setattr(market, "_load_amfi_navs", lambda: None)
    monkeypatch.setattr(market, "_mf_nav_store", {})
    assert TestClient(server.app).get("/api/mf/search", params={"q": "nippon"}).status_code == 503
    assert "not loaded" in server._tool_search_mf({"query": "nippon"})["error"]
    monkeypatch.setattr(market, "_mf_nav_store", {"1": {"scheme_name": "Other Fund", "fund_house": "", "plan": "", "option": ""}})
    assert server._tool_search_mf({"query": "nippon"}) == {"results": []}      # loaded: empty is a real "no match"


def test_bulk_fundamentals_keeps_order_and_reports_failures_in_place(arya, monkeypatch):
    server, market, _ = arya
    monkeypatch.setattr(server, "get_multiple_fundamentals", market.get_multiple_fundamentals)
    monkeypatch.setattr(market, "get_fundamentals", lambda s, e="NSE": {"error": "x", "symbol": s} if s == "BAD" else {"symbol": s, "pe_ratio": 10.0})
    r = TestClient(server.app).get("/api/fundamentals", params={"symbols": "TCS,bad,INFY"})
    assert r.status_code == 200
    out = r.json()["fundamentals"]
    assert [x["symbol"] for x in out] == ["TCS", "BAD", "INFY"] and "error" in out[1] and out[2]["pe_ratio"] == 10.0
