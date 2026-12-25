import pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 700), (390, 844), (1280, 800)):
        pg = b.new_context(viewport={'width': w, 'height': h}, service_workers='block').new_page()
        pg.goto(base + '/login.html', wait_until='domcontentloaded'); pg.wait_for_timeout(2500)
        pg.screenshot(path=f'design/evidence/shots/login-{w}.png')
        print(w, pg.evaluate("""()=>{const y=s=>Math.round(document.querySelector(s).getBoundingClientRect().y);const tiny=[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.x<30&&r.y<30}).map(e=>e.id+'.'+e.className+' '+(e.getAttribute('aria-label')||''));return JSON.stringify({sw:document.documentElement.scrollWidth,email:y('#loginEmail'),h1:y('h1'),cards:y('.analogy-vault'),tiny})}"""))
