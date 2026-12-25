"""T-207: a new person on a 375 px phone records one money action from Home in three taps, and it is counted (on device)."""
import json
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
pw_api = pytest.importorskip("playwright.sync_api")
from smoke_pages import static_server  # noqa: E402


def test_three_taps_from_home_record_a_first_session_action():
    with static_server() as base, pw_api.sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(channel="chromium")
        except Exception as e:  # noqa: BLE001
            pytest.skip(f"Chromium unavailable: {e}")
        ctx = browser.new_context(viewport={"width": 375, "height": 812}, has_touch=True, is_mobile=True)
        ctx.set_default_timeout(120_000)
        pg = ctx.new_page()
        pg.goto(f"{base}/html/home.html", wait_until="domcontentloaded")
        pg.wait_for_function("window.FinosActions && document.getElementById('finos-qc-fab')")
        pg.tap("#finos-qc-fab")                                        # 1
        pg.tap(".finos-qc-key:text-is('5')")                           # 2
        pg.tap(".finos-qc-save")                                       # 3
        txns = json.loads(pg.evaluate("localStorage.getItem('finos_transactions')") or "[]")
        counted = json.loads(pg.evaluate("localStorage.getItem('finos_actions')") or "{}")
        browser.close()
    assert [t["amount"] for t in txns] == [5]
    (week,) = counted["weeks"].values()
    assert week == {"n": 1, "first": True}
