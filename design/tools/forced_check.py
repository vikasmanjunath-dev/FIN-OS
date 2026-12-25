import pathlib, sys
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
with sync_playwright() as p:
    pg = p.chromium.launch().new_context(viewport={'width': 640, 'height': 800}, forced_colors='active', color_scheme=sys.argv[1], service_workers='block').new_page()
    for n, f in (('onb', 'html/onboarding.html'), ('login', 'login.html')):
        pg.goto(f'{base}/{f}', wait_until='domcontentloaded'); pg.wait_for_timeout(2500); pg.screenshot(path=f'design/evidence/shots/forced-{n}.png')
