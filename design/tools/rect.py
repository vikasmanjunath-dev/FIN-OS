import sys, pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(viewport={'width': int(sys.argv[2]), 'height': 900})
    pg.goto(f'{base}/html/{sys.argv[1]}.html', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    for s in sys.argv[3:]:
        print(s, pg.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return [r.x,r.y,r.width,r.height].map(Math.round).concat(c.position,c.bottom,c.left)}", s))
