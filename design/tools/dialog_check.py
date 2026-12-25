#!/usr/bin/env python3
"""Open each modal, then check focus moves in, Tab stays in, Escape closes and focus returns."""
import pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
CASES = [('couple-finance', 'goalModal', 'openGoalModal()'), ('couple-finance', 'respModal', 'openRespModal()'), ('simulator-landing', 'readinessModal', 'showReadinessGate()')]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(service_workers='block').new_page()
    for page, mid, opener in CASES:
        pg.goto(f'{base}/html/{page}.html', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
        pg.evaluate("document.body.insertAdjacentHTML('afterbegin','<button id=probe>probe</button>');document.getElementById('probe').focus()")
        pg.evaluate(opener); pg.wait_for_timeout(500)
        inside = lambda: pg.evaluate("i=>document.getElementById(i).contains(document.activeElement)", mid)
        a = inside(); stays = True
        for _ in range(12): pg.keyboard.press('Tab'); stays = stays and inside()
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        closed = not pg.evaluate("i=>document.getElementById(i).classList.contains('open')", mid)
        back = pg.evaluate("document.activeElement.id") == 'probe'
        print(mid, 'focus-in', a, 'trapped', stays, 'esc-closes', closed, 'focus-back', back)
