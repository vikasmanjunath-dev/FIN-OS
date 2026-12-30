"""Lent and Borrowed, Next 30 Days, saved plans, missed reel questions and the login email hint, on the real pages."""
import datetime as dt
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from test_new_tools_ui import env, open_page  # noqa: E402,F401  (env is a fixture)


def day(n):
    return (dt.date.today() + dt.timedelta(days=n)).isoformat()


def test_lent_add_part_repay_and_csv(env):  # noqa: F811
    base, browser = env
    ctx, pg, errors = open_page(browser, base, "html/lent.html")
    pg.wait_for_load_state("load")
    pg.fill("#l-person", "Ravi")
    pg.fill("#l-amount", "5k")
    pg.click("#lf [type=submit]")
    pg.on("dialog", lambda d: d.accept("2,000"))
    pg.get_by_role("button", name="Record a part repayment for Ravi").click()
    pg.wait_for_function("document.querySelector('main li').textContent.includes('2,000 paid back')")
    assert "3,000" in pg.inner_text("main li")
    with pg.expect_download() as got:
        pg.click("#l-csv")
    assert '"Ravi","lent","3000","2000"' in open(got.value.path(), encoding="utf-8").read()
    assert errors == []
    ctx.close()


def test_next_30_days_lowest_point_emi_and_calendar(env):  # noqa: F811
    base, browser = env
    seed = {"finos_home_loan_emi": "25000",
            "finos_lending": json.dumps([{"id": 1, "person": "Asha", "amount": 700, "kind": "borrowed", "date": day(3), "settled": False}])}
    ctx, pg, errors = open_page(browser, base, "html/next-30-days.html", seed)
    pg.wait_for_load_state("load")
    pg.fill("#n-bal", "1000")
    pg.fill("#n-emi", "31")   # the month's last day when there is no 31st
    assert "Home loan EMI" in pg.inner_text("#n-list")
    assert "−₹24,700" in pg.inner_text("#n-sum")
    with pg.expect_download() as got:
        pg.click("#n-ics")
    assert "BEGIN:VEVENT" in open(got.value.path(), encoding="utf-8").read()
    assert errors == []
    ctx.close()


def test_saving_a_plan_counts_once_a_day(env):  # noqa: F811
    base, browser = env
    seed = {"finos_retire_current_age": "30", "finos_retire_age": "60", "finos_retire_exp_mo": "50000"}
    ctx, pg, errors = open_page(browser, base, "html/retirement-planner.html", seed)
    pg.wait_for_selector("#rp-save")
    pg.wait_for_function("!!localStorage.getItem('finos_retire_required') && !!window.FinosActions")
    pg.click("#rp-save")
    pg.click("#rp-save")
    weeks = json.loads(pg.evaluate("localStorage.getItem('finos_actions')"))["weeks"]
    assert sum(w["n"] for w in weeks.values()) == 1
    assert errors == []
    ctx.close()


def test_missed_reel_question_is_offered_again(env):  # noqa: F811
    base, browser = env
    seed = {"finos_session_reels_web_missed": json.dumps({"start-early": {"day": "2026-01-01", "right": 0}})}
    ctx, pg, errors = open_page(browser, base, "html/reels.html", seed)
    pg.get_by_role("button", name="Try again (1)").click()
    pg.locator("#rl-retry button").first.click()
    pg.wait_for_selector(".rl-card")
    assert errors == []
    ctx.close()


def test_login_email_hint_can_be_forgotten(env):  # noqa: F811
    base, browser = env
    ctx, pg, errors = open_page(browser, base, "login.html", {"finos_email_hint": "a•••@example.com"})
    pg.wait_for_load_state("load")
    assert "a•••@example.com" in pg.inner_text("#emailHint")
    pg.locator("#emailHint button").click()
    assert pg.evaluate("localStorage.getItem('finos_email_hint')") is None
    assert errors == []
    ctx.close()


def test_money_score_move_can_be_done_and_undone_but_counts_once(env):  # noqa: F811
    base, browser = env
    ctx, pg, errors = open_page(browser, base, "html/money-score.html")
    pg.wait_for_selector("#ms-form")
    values = ["30", "100000", "60000", "50000", "10000", "5000", "1", "0", "0", "0"]
    for i, box in enumerate(pg.locator("#ms-form input[type=number], #ms-form input[inputmode]").all()):
        box.fill(values[i % len(values)])
    pg.click("#ms-form [type=submit]")
    move = pg.locator("[data-move-done]").first
    for pressed in ("true", "false", "true"):
        move.click()
        assert move.get_attribute("aria-pressed") == pressed
    weeks = json.loads(pg.evaluate("localStorage.getItem('finos_actions')"))["weeks"]
    assert sum(w["n"] for w in weeks.values()) == 1
    assert errors == []
    ctx.close()


def test_damaged_saved_rows_never_blank_the_new_pages(env):  # noqa: F811
    base, browser = env
    seed = {"finos_lending": '[null,{"person":5},{"person":"Ok","kind":"lent","amount":1,"date":""}]',
            "finos_subscriptions": "{", "finos_insurance_policies": "[null]", "finos_fd_portfolio": '"x"'}
    for path, expected in (("html/lent.html", "Ok"), ("html/next-30-days.html", "no date is not listed: 1")):
        ctx, pg, errors = open_page(browser, base, path, seed)
        pg.wait_for_load_state("load")
        assert expected in pg.inner_text("main")
        assert errors == []
        ctx.close()


def test_lent_undo_delete_and_next_30_rows_link_back(env):  # noqa: F811
    base, browser = env
    seed = {"finos_lending": json.dumps([{"id": 1, "person": "Asha", "amount": 700, "kind": "lent", "date": day(3), "settled": False}])}
    ctx, pg, errors = open_page(browser, base, "html/lent.html", seed)
    pg.wait_for_load_state("load")
    pg.get_by_role("button", name="Delete entry for Asha").click()
    assert pg.locator("#l-list li").count() == 0
    pg.get_by_role("button", name="Undo delete of Asha").click()
    assert pg.locator("#l-list li").count() == 1
    pg.goto(f"{base}/html/next-30-days.html")
    pg.locator("#n-list a", has_text="Asha").click()
    pg.wait_for_url("**/lent.html")
    assert errors == []
    ctx.close()
