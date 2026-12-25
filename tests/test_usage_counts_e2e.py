"""Money-action counts in the browser (T-103): uploaded only with consent and a session, and erased with the rest.
The sign-in SDK is replaced by a fake that records every upsert; no request reaches Supabase."""
import json
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
pw_api = pytest.importorskip("playwright.sync_api")
from smoke_pages import static_server  # noqa: E402

FAKE_SDK = """
window.__upserts = [];
const chain = () => new Proxy(function () {}, {
  get: (_, k) => k === 'then' ? (ok) => ok({ data: null, error: null }) : chain(),
  apply: () => chain(),
});
window.supabase = { createClient: () => ({
  auth: { getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'a@b.test' }, access_token: 't' } } }),
          getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  from: (table) => table === 'usage_weekly'
    ? { upsert: async (rows) => { window.__upserts.push(rows); return { error: null }; } }
    : chain(),
  channel: () => chain(), rpc: () => chain(),
}) };
"""
YES = {"actions": {"granted": True, "at": "2027-01-01T00:00:00Z", "v": 1}}


@pytest.fixture()
def env():
    with static_server() as base, pw_api.sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(channel="chromium")
        except Exception as e:  # noqa: BLE001
            pytest.skip(f"Chromium unavailable: {e}")
        yield base, browser
        browser.close()


def open_page(env, path, seed=None):
    base, browser = env
    ctx = browser.new_context(service_workers="block")
    ctx.set_default_timeout(300_000)                                        # a busy machine must not look like a failure
    outside = []

    def route(r):
        url = r.request.url
        if url.startswith(base):
            return r.continue_()
        outside.append(url)
        return r.abort()

    ctx.route("**/*", route)
    ctx.add_init_script(FAKE_SDK)
    if seed:
        ctx.add_init_script("(s => { if (sessionStorage.getItem('seeded')) return; for (const k in s) localStorage.setItem(k, s[k]); sessionStorage.setItem('seeded', '1'); })(%s)"
                            % json.dumps({k: json.dumps(v) for k, v in seed.items()}))
    pg = ctx.new_page()
    pg.goto(f"{base}/html/{path}", wait_until="load")
    pg.wait_for_function("window.FinosActions")
    return pg, outside


@pytest.mark.parametrize("path", ["home.html", "dashboard.html"])
def test_signed_in_and_consented_uploads_from_ordinary_pages(env, path):
    pg, _ = open_page(env, path, {"finos_consents": YES})
    pg.wait_for_function("window.__upserts.length > 0")
    row = pg.evaluate("window.__upserts[0][0]")
    assert row["user_id"] == "u1" and row["platform"] == "web" and set(row) == {"user_id", "iso_week", "platform", "actions", "first_session"}


def test_without_consent_nothing_is_uploaded(env):
    pg, outside = open_page(env, "home.html")
    pg.evaluate("FinosActions.record('goal')")
    assert pg.evaluate("FinosActions.autoSync()")["reason"] == "no-consent"
    assert pg.evaluate("window.__upserts") == []
    assert not [u for u in outside if "usage_weekly" in u]


def test_privacy_page_offers_the_switch_and_turning_it_on_counts_as_consent(env):
    pg, _ = open_page(env, "privacy.html")
    box = pg.locator("#pv-consents input[data-id='actions']")
    assert not box.is_checked()
    box.check()
    assert pg.evaluate("FinosActions.consented()") is True


def test_erasing_local_data_removes_the_counts(env):
    pg, _ = open_page(env, "settings.html")
    pg.evaluate("FinosActions.record('plan')")
    assert pg.evaluate("localStorage.getItem('finos_actions')")
    pg.evaluate("clearLocalAppData()")
    assert pg.evaluate("localStorage.getItem('finos_actions')") is None
