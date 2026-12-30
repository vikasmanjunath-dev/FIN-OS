"""Calculator extras on the SIP page: shared link, saved sets, amount in words and the yearly CSV."""
import os
import sys
from pathlib import Path
from urllib.parse import quote

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from smoke_pages import static_server  # noqa: E402

sync_api = pytest.importorskip("playwright.sync_api")
PAGE = "calculators/investment & wealth/sip.html"


@pytest.fixture(scope="module")
def site():
    with static_server() as base, sync_api.sync_playwright() as pw:
        exe = os.environ.get("PW_CHROME")
        try:
            browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch(channel="chromium")
        except sync_api.Error as e:
            pytest.skip(f"no browser: {str(e).splitlines()[0]}")
        context = browser.new_context(service_workers="block", accept_downloads=True)
        context.set_default_timeout(60_000)
        context.add_init_script("Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.copied = t; return Promise.resolve(); } } });")
        context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        yield base, context
        browser.close()


def open_page(site, suffix=""):
    base, context = site
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"{base}/{quote(PAGE)}{suffix}")
    if not suffix:
        page.wait_for_load_state("load")
        page.locator("body").dispatch_event("pointerdown")  # the extras load on first touch
    page.wait_for_selector("#calc-link button", state="attached")
    return page, errors


def test_link_round_trip_and_words(site):
    page, errors = open_page(site)
    page.fill("#monthlyNum", "250000")
    page.locator("#calc-link button").first.evaluate("b => b.click()")
    page.wait_for_function("window.copied")
    link = page.evaluate("window.copied")
    suffix = "#" + link.split("#", 1)[1]
    again, errors2 = open_page(site, suffix)
    again.wait_for_function("document.querySelector('#monthlyNum').value === '250000'")
    again.wait_for_function("[...document.querySelectorAll('.amount-words')].some(e => /lakh/i.test(e.textContent))")
    assert errors + errors2 == []


def test_yearly_csv(site):
    page, errors = open_page(site)
    with page.expect_download() as download:
        page.locator(".cs-csv").first.evaluate("b => b.click()")
    lines = Path(download.value.path()).read_text().strip().splitlines()
    assert lines[0].lower().startswith("year") and len(lines) == 11  # header plus the default 10 years
    assert errors == []


def test_save_a_set_to_compare(site):
    page, errors = open_page(site)
    page.locator(".cs-save").first.evaluate("b => b.click()")
    page.wait_for_function("JSON.stringify(localStorage).includes('finos_scenarios')")
    assert page.evaluate("Object.keys(localStorage).includes('finos_scenarios')")
    assert errors == []


def test_delete_a_saved_set(site):
    page, errors = open_page(site)
    page.locator(".cs-save").first.evaluate("b => b.click()")
    page.get_by_role("button", name="Delete Set 1").evaluate("b => b.click()")
    assert "Set 1" not in page.evaluate("localStorage.getItem('finos_scenarios') || ''")
    assert page.get_by_role("button", name="Delete Set 1").count() == 0
    assert errors == []
