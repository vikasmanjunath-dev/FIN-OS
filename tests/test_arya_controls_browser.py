"""Arya side panel: Stop keeps what was written, Copy is offered, an expense is saved only on confirm, and sharing can be turned off.
The model is replaced by a stream that sends one line and then waits."""
import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from smoke_pages import static_server  # noqa: E402

sync_api = pytest.importorskip("playwright.sync_api")

FAKE_MODEL = """
const real = window.fetch;
window.fetch = (u, o = {}) => {
  u = String(u.url || u);
  if (/\\/api\\/tags/.test(u)) return Promise.resolve(new Response(JSON.stringify({ models: [{ name: 'qwen3:4b' }] })));
  if (/\\/api\\/generate/.test(u)) return Promise.resolve(new Response(new ReadableStream({ start(k) {
    k.enqueue(new TextEncoder().encode(JSON.stringify({ response: 'Partial answer about your budget.' }) + '\\n'));
    o.signal && o.signal.addEventListener('abort', () => k.error(new DOMException('a', 'AbortError')));
  } })));
  return real(u, o);
};
"""


@pytest.fixture
def panel():
    with static_server() as base, sync_api.sync_playwright() as pw:
        exe = os.environ.get("PW_CHROME")
        try:
            browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch(channel="chromium")
        except sync_api.Error as e:
            pytest.skip(f"no browser: {str(e).splitlines()[0]}")
        context = browser.new_context(service_workers="block")
        context.set_default_timeout(60_000)
        context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        context.add_init_script(FAKE_MODEL)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"{base}/html/subscription-tracker.html")
        page.wait_for_function("window.AryaSidebar")
        page.evaluate("window.AryaSidebar.open()")
        page.wait_for_selector("#arya-sp-input")
        yield page
        assert errors == []
        browser.close()


def say(page, text):
    page.fill("#arya-sp-input", text)
    page.locator("#arya-sp-send").evaluate("b => b.click()")


def last(page):
    return page.locator("#arya-sp-messages .asp-msg.arya .asp-msg-bubble").last


def test_stop_and_copy(panel):
    say(panel, "How is my monthly budget looking?")
    panel.wait_for_function("document.querySelector('#arya-sp-messages').textContent.includes('Partial answer')")
    panel.locator("#arya-sp-stop").evaluate("b => b.click()")
    panel.wait_for_selector(".asp-copy-btn", state="attached")
    assert "(stopped)" in last(panel).text_content() and panel.locator("#arya-sp-stop").count() == 0
    assert panel.locator(".asp-source").count() == 1


def test_expense_needs_a_confirm(panel):
    say(panel, "spent 250 on coffee")
    panel.wait_for_selector("#arya-sp-messages select")
    assert panel.evaluate("window.FinosBudget.transactions().length") == 0
    last(panel).locator("button", has_text="Add expense").evaluate("b => b.click()")
    assert panel.evaluate("window.FinosBudget.transactions().map(t => [t.amount, t.category])") == [[250, "Food & Dining"]]


def test_sharing_can_be_turned_off(panel):
    say(panel, "/data")
    panel.wait_for_selector("#arya-sp-messages pre", state="attached")
    last(panel).locator("button").evaluate("b => b.click()")
    panel.wait_for_function("localStorage.getItem('finos_arya_share') === '0'")
    assert "turned off sharing" in panel.locator("#arya-sp-messages pre").last.text_content()
