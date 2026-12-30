"""The new pages offline, the lazy importer offline, and a backup round trip."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from test_new_tools_ui import env, open_page  # noqa: E402,F401  (env is a fixture)
from test_pwa_sw import REGISTER_JS  # noqa: E402

LEND = json.dumps([{"id": 1, "person": "Asha", "amount": 700, "kind": "lent", "date": "", "settled": False}])


def test_new_pages_and_importer_work_offline(env):  # noqa: F811
    base, browser = env
    ctx, pg, errors = open_page(browser, base, "html/home.html", {"finos_lending": LEND})
    pg.wait_for_load_state("load")
    pg.evaluate(REGISTER_JS)
    pg.goto(f"{base}/html/net-worth.html")   # pages outside the precache open offline only once visited
    pg.wait_for_load_state("load")
    ctx.set_offline(True)
    pg.goto(f"{base}/html/lent.html")
    assert "Asha" in pg.inner_text("#l-list")
    pg.goto(f"{base}/html/next-30-days.html")
    assert "no date is not listed" in pg.inner_text("#n-sum")
    pg.goto(f"{base}/html/net-worth.html")
    pg.evaluate("FinosImport.openDialog()")
    pg.wait_for_selector("input[type=file]", state="attached")
    assert errors == []
    ctx.close()


def test_backup_round_trip_keeps_lending_and_leaves_the_email_hint(env):  # noqa: F811
    base, browser = env
    seed = {"finos_lending": LEND, "finos_saved_plans": '[{"day":"2026-01-01","required":1,"corpus":0}]', "finos_email_hint": "a•••@x.com"}
    ctx, pg, errors = open_page(browser, base, "html/settings.html", seed)
    pg.wait_for_function("!!window.FinosStore && !!window.FinosStore.exportAll")
    result = pg.evaluate("""async () => {
        const backup = FinosStore.exportAll();
        const names = Object.keys(backup.data);
        localStorage.removeItem('finos_lending'); localStorage.removeItem('finos_saved_plans');
        await FinosStore.importComplete(JSON.parse(JSON.stringify(backup)));
        return { names, lending: localStorage.getItem('finos_lending'), plans: localStorage.getItem('finos_saved_plans') };
    }""")
    assert "finos_email_hint" not in result["names"]
    assert json.loads(result["lending"])[0]["person"] == "Asha"
    assert json.loads(result["plans"])[0]["required"] == 1
    assert errors == []
    ctx.close()
