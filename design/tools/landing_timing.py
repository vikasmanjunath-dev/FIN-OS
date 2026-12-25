#!/usr/bin/env python3
"""Landing page at 390px: first paint and what is visible over time, for each site folder given."""
import pathlib, sys
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
out = pathlib.Path('design/evidence/shots/landing'); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for label, folder in (a.split('=', 1) for a in sys.argv[1:]):
        base = serve(folder)
        pg = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block').new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:90]))
        pg.goto(base + '/index.html', wait_until='commit'); last = 0
        for t in (400, 1200, 2500, 5000):
            pg.wait_for_timeout(t - last); last = t
            pg.screenshot(path=str(out / f'{label}-{t}.png'))
        print(label, pg.evaluate("JSON.stringify({fcp:performance.getEntriesByName('first-contentful-paint').map(e=>Math.round(e.startTime)),intro:getComputedStyle(document.querySelector('.intro')||document.body).display})"), errs[:2])
