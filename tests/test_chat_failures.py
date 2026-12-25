"""T-116, T-214: when the model service answers 429 or 502 the chat still replies, and nothing typed or stored runs as HTML."""
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
pytest.importorskip("playwright.sync_api")
from test_injection_payloads import BAD, assert_inert, open_page, site  # noqa: E402,F401


@pytest.mark.parametrize("status", [429, 502])
def test_chat_answers_when_the_model_fails(site, status):  # noqa: F811
    ctx, pg = open_page(site, "home.html", {}, until="domcontentloaded")
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.route(lambda url: ":11434/" in url or ":8767/" in url, lambda route: route.fulfill(status=status, body="busy"))
    pg.evaluate("t => localStorage.setItem('finos_display_name', t)", BAD)
    pg.wait_for_function("window.AryaSidebar || document.querySelector('.finos-fab')")
    pg.evaluate("window.AryaSidebar ? AryaSidebar.open() : document.querySelector('.finos-fab').click()")
    pg.wait_for_function("window.AryaSidebar && document.getElementById('arya-sp-input')")
    pg.wait_for_timeout(6000)                                           # the panel's own first message goes out first
    pg.wait_for_function("!document.getElementById('arya-sp-input').disabled")
    pg.evaluate("t => AryaSidebar.ask('please review ' + t)", BAD)
    pg.wait_for_function("[...document.querySelectorAll('.asp-msg.user')].some(e => e.textContent.includes('please review'))")
    pg.wait_for_function("!document.getElementById('arya-sp-input').disabled "
                         "&& document.querySelectorAll('.asp-msg.arya').length > 0")
    assert pg.locator(".asp-msg.arya .asp-msg-bubble").last.inner_text().strip()
    assert_inert(pg)
    assert not errors, errors
    ctx.close()


def test_a_question_asked_while_replying_is_not_dropped(site):       # T-232  # noqa: F811
    ctx, pg = open_page(site, "home.html", {}, until="domcontentloaded")
    pg.route(lambda url: ":11434/" in url or ":8767/" in url, lambda route: route.fulfill(status=502, body="busy"))
    pg.wait_for_function("window.AryaSidebar || document.querySelector('.finos-fab')")
    pg.evaluate("window.AryaSidebar ? AryaSidebar.open() : document.querySelector('.finos-fab').click()")
    pg.wait_for_function("window.AryaSidebar && document.getElementById('arya-sp-input')")
    pg.evaluate("AryaSidebar.ask('first question'); AryaSidebar.ask('second question')")
    pg.wait_for_function("['first question', 'second question'].every(q => "
                         "[...document.querySelectorAll('.asp-msg.user')].some(e => e.textContent.includes(q)))")
    ctx.close()
