import pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
with sync_playwright() as p:
    ctx = p.chromium.launch().new_context(viewport={'width': 320, 'height': 700}, service_workers='block')
    pg = ctx.new_page(); pg.set_default_navigation_timeout(120000); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:90]))
    for f in ['index.html', 'html/learn-analysis.html']:
        pg.goto(f'{base}/{f}', wait_until='domcontentloaded'); ws = []
        for _ in range(12): pg.wait_for_timeout(500); ws.append(pg.evaluate('document.documentElement.scrollWidth'))
        print(f, ws)
    for f in ['html/simulator.html', 'html/trading-simulator.html']:
        errs.clear(); pg.goto(f'{base}/{f}', wait_until='load', timeout=90000); pg.wait_for_timeout(2500); print(f, errs[:3])
    pg.goto(f'{base}/login.html', wait_until='domcontentloaded'); pg.wait_for_timeout(800)
    pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab')
    pg.focus('#loginEmail'); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab'); print('login', pg.evaluate("getComputedStyle(document.activeElement).outline + ' ' + document.activeElement.id"))
    pg.goto(f'{base}/html/epf-tracker.html', wait_until='domcontentloaded'); pg.wait_for_timeout(1200)
    for _ in range(45):
        pg.keyboard.press('Tab')
        if pg.evaluate("document.activeElement.id") == 'epf-doj': print('date', pg.evaluate("getComputedStyle(document.activeElement).outline")); break
