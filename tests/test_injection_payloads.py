"""T-212, T-213: HTML in an imported file or in a goal / subscription name shows as text and never runs."""
import json
import os
import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
pw_api = pytest.importorskip("playwright.sync_api")
from smoke_pages import static_server  # noqa: E402

BAD = '<img src=x-inj onerror="window.__inj=1">'
STATEMENT = ("Date,Narration,Debit,Credit,Balance\n"
             '01/12/2026,"<img src=x-inj onerror=""window.__inj=1"">",500,,9500\n'
             '02/12/2026,"SALARY <img src=x-inj onerror=""window.__inj=1"">",,1000,10500\n')
HOLDINGS = ("Instrument,Qty.,Avg. cost,LTP,Cur. val\n"
            '"<img src=x-inj onerror=""window.__inj=1"">",10,100,110,1100\n')


@pytest.fixture(scope="module")
def site():
    with static_server() as base, pw_api.sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(channel="chromium")
        except Exception as e:  # noqa: BLE001
            pytest.skip(f"Chromium unavailable: {e}")
        yield base, browser
        browser.close()


def open_page(site, path, storage=None, until="load"):
    base, browser = site
    ctx = browser.new_context()
    ctx.set_default_timeout(120_000)
    if storage:
        ctx.add_init_script("".join(f"localStorage.setItem({json.dumps(k)}, {json.dumps(json.dumps(v))});" for k, v in storage.items()))
    pg = ctx.new_page()
    pg.goto(f"{base}/html/{path}", wait_until=until)
    return ctx, pg


def assert_inert(pg):
    pg.wait_for_timeout(500)                                           # an injected image would have failed to load by now
    assert pg.evaluate("window.__inj === undefined")
    assert pg.locator('img[src="x-inj"]').count() == 0


def test_statement_rows_are_text(site):
    ctx, pg = open_page(site, "import-statement.html", until="domcontentloaded")
    pg.wait_for_selector("#si-file", state="attached")
    pg.wait_for_function("window.FinosStatement")
    pg.set_input_files("#si-file", {"name": "s.csv", "mimeType": "text/csv", "buffer": STATEMENT.encode()})
    pg.wait_for_selector("#si-preview .si-sum")
    assert_inert(pg)
    ctx.close()


def test_holding_names_are_text(site):
    ctx, pg = open_page(site, "net-worth.html")
    pg.wait_for_function("window.FinosImport")
    pg.evaluate("FinosImport.openDialog()")
    pg.set_input_files("#finos-import-file", {"name": "h.csv", "mimeType": "text/csv", "buffer": HOLDINGS.encode()})
    pg.wait_for_selector("#finos-import-apply")
    assert "x-inj" in pg.inner_text("#finos-import-out")               # the payload reached the screen, as text
    assert_inert(pg)
    ctx.close()


@pytest.mark.parametrize("path", ["life-goals-planner.html", "financial-calendar.html", "subscription-tracker.html"])
def test_saved_names_are_text(site, path):
    ctx, pg = open_page(site, path, {
        "finos_goals": [{"name": BAD, "target": 500000, "target_date": "2027-06-01", "deadline": "2027-01-15"}],
        "finos_subscriptions": [{"id": "a", "name": BAD, "note": BAD, "amount": 199, "cycle": "monthly",
                                 "nextDate": "2027-01-10", "status": "active"}],
    })
    if path == "financial-calendar.html":                              # the list is drawn when its tab is opened
        pg.wait_for_function("window.FinosCalendar")
        pg.evaluate("FinosCalendar.renderUpcoming(document.getElementById('fc-upcoming-mount'), 45)")
    pg.wait_for_function("document.body.innerHTML.includes('x-inj')")   # the name really was drawn
    assert_inert(pg)
    ctx.close()


def test_saved_agent_runs_are_text(site):                             # T-214: the panel's run history
    ctx, pg = open_page(site, "home.html", {
        "arya_run_history_v2": [{"id": 1, "ts": "24/12/2026, 10:00", "goal": BAD, "answer": BAD, "steps": 1, "toolsUsed": []}]}, until="domcontentloaded")
    pg.wait_for_function("window.AryaSidebar || window.FinosAryaLazy || document.querySelector('.finos-fab')")
    pg.evaluate("window.AryaSidebar ? AryaSidebar.open() : document.querySelector('.finos-fab').click()")
    pg.click('.asp-tab[data-view="agent"]')
    pg.wait_for_function("(document.getElementById('agt-history-list') || {}).textContent?.includes('x-inj')")
    assert_inert(pg)
    ctx.close()


def test_goal_name_in_the_panel_snapshot_is_text(site):                 # T-231
    ctx, pg = open_page(site, "home.html", {}, until="domcontentloaded")
    pg.wait_for_function("window.AryaSidebar || document.querySelector('.finos-fab')")
    # the panel's goals come from the signed-in cloud profile, so hand it that shape directly
    pg.evaluate("name => { window.FINOS_USER_CONTEXT = {financial: {goals: [{name, target: 500000, progress: 2}]}}; }", BAD)
    pg.evaluate("window.AryaSidebar ? AryaSidebar.open() : document.querySelector('.finos-fab').click()")
    pg.wait_for_function("document.querySelector('.asp-snap-goal-name')")
    assert_inert(pg)
    assert "x-inj" in pg.locator(".asp-snap-goal-name").first.inner_text()
    ctx.close()


def test_sip_fd_and_insurance_names_on_the_calendar_are_text(site):   # T-234
    ctx, pg = open_page(site, "financial-calendar.html", {
        "finos_sip_portfolio": [{"fundName": BAD, "monthlyAmount": 500, "startDate": "2026-01-01"}],
        "finos_fd_portfolio": [{"bank": BAD, "principal": 1000, "startDate": "2026-01-10", "termMonths": 12}],
        "finos_insurance_policies": [{"name": BAD, "premium": 900, "renewal_date": "2027-01-05"}]}, until="domcontentloaded")
    pg.wait_for_function("window.FinosCalendar && document.getElementById('fc-upcoming-mount')")
    pg.evaluate("FinosCalendar.renderUpcoming(document.getElementById('fc-upcoming-mount'), 45)")
    pg.wait_for_function("document.getElementById('fc-upcoming-mount').textContent.includes('x-inj')")
    assert_inert(pg)
    ctx.close()


def test_gold_holding_names_are_text(site):                           # T-236
    ctx, pg = open_page(site, "gold-tracker.html", {
        "finos_gold_portfolio": [{"id": "g1", "type": "physical", "name": BAD, "grams": 10, "buyPrice": 6000, "buyDate": "2026-01-01"}]},
        until="domcontentloaded")
    pg.wait_for_function("document.body.textContent.includes('x-inj')")
    assert_inert(pg)
    ctx.close()


def test_no_stored_value_becomes_markup_in_any_panel_tab(site):  # noqa: F811
    """Seed every storage key the panel reads with markup, open each tab, expect no element from it."""
    source = (Path(__file__).resolve().parents[1] / "js/arya-sidebar-panel.js").read_text()
    keys = sorted(set(re.findall(r"""(?:get|getItem|safeJson|getJSON)\(\s*['"]((?:finos|arya)_\w+)['"]""", source)))
    fields = "name title text content goal answer category symbol ticker note description label type date ts id merchant action msg summary".split()
    lists = r"goals$|debts|transactions|history|memor|watchlist|holdings|portfolio$|bills|subscriptions|reminders|alerts|log|chat|insurance|fds?$|sips?$|assets|liabil"
    store = {}
    for key in keys:
        bad = f'<img src=x-inj data-k="{key}" onerror="window.__inj=1">'
        record = dict.fromkeys(fields, bad) | {"amount": 1000, "value": 1000, "target": 5000, "saved": 100, "progress": 2}
        store[key] = [record] if re.search(lists, key) else record if re.search(r"context|profile|net_worth|streak|cache|data", key) else bad
    ctx, pg = open_page(site, "home.html", store, until="domcontentloaded")
    pg.route(lambda url: ":11434/" in url or ":8767/" in url, lambda route: route.fulfill(status=502, body="busy"))
    pg.wait_for_function("window.AryaSidebar || document.querySelector('.finos-fab')")
    pg.evaluate("window.AryaSidebar ? AryaSidebar.open() : document.querySelector('.finos-fab').click()")
    pg.wait_for_function("window.AryaSidebar && document.getElementById('arya-sp-input')")
    pg.wait_for_timeout(7000)
    found = "[...new Set([...document.querySelectorAll('img[src=\"x-inj\"]')].map(i => i.dataset.k + ' in ' + i.parentElement.className))]"
    sinks = set(pg.evaluate(found))
    tabs = pg.evaluate("(window.__tabs = [...document.querySelectorAll('[class*=asp-] [data-view], [class*=asp-] [data-tab], .asp-tab, .asp-nav-btn')]).length")
    assert tabs >= 5, "the panel's tabs were not found"
    for index in range(tabs):
        pg.evaluate("i => window.__tabs[i].click()", index)
        pg.wait_for_timeout(700)
        sinks |= set(pg.evaluate(found))
    assert not sinks, sorted(sinks)
    ctx.close()
