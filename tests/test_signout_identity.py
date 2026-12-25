"""After signing out, the identity this tab cached (id, name, e-mail, profile) is not restored."""
import json
import os
import sys

import pytest

pw_api = pytest.importorskip("playwright.sync_api")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from smoke_pages import static_server  # noqa: E402
from test_usage_counts_e2e import FAKE_SDK  # noqa: E402

CACHED = {"_user_id": "u-old", "identity": {"email": "old@b.test", "name": "Old Person"}, "profile": {"income": 1}, "_sync_phase": "full"}
SIGNED_OUT = FAKE_SDK + "\n;{ const make = window.supabase.createClient; window.supabase.createClient = (...a) => { const c = make(...a); c.auth.getSession = async () => ({ data: { session: null } }); return c; }; }"


def test_cached_identity_is_dropped_when_there_is_no_session():
    with static_server() as base, pw_api.sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(channel="chromium")
        except Exception as e:  # noqa: BLE001
            pytest.skip(f"Chromium unavailable: {e}")
        ctx = browser.new_context(service_workers="block")
        ctx.set_default_timeout(120_000)
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        ctx.add_init_script(SIGNED_OUT)
        ctx.add_init_script("if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); sessionStorage.setItem('FINOS_USER_CONTEXT', %s); }"
                            % json.dumps(json.dumps(CACHED)))
        pg = ctx.new_page()
        pg.goto(f"{base}/html/home.html", wait_until="domcontentloaded")
        pg.wait_for_function("window.FINOS_USER_CONTEXT && !window.FINOS_USER_CONTEXT._user_id")
        now = pg.evaluate("JSON.stringify([window.FINOS_USER_CONTEXT, sessionStorage.getItem('FINOS_USER_CONTEXT')])")
        assert "old@b.test" not in now and "u-old" not in now and "Old Person" not in now
        browser.close()
