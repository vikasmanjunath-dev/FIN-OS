import sys, pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.'); AXE = pathlib.Path('node_modules/axe-core/axe.min.js').read_text()
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(viewport={'width': int(__import__('os').environ.get('W', '390')), 'height': 900})
    for page in sys.argv[1:]:
        pg.goto(f'{base}/html/{page}.html', wait_until='domcontentloaded'); pg.wait_for_timeout(1200); pg.add_script_tag(content=AXE)
        for n in pg.evaluate("async()=>(await axe.run(document,{runOnly:['target-size','color-contrast']})).violations.flatMap(v=>v.nodes.map(n=>({t:n.target.join(' '),s:n.failureSummary,r:n.any.flatMap(a=>(a.relatedNodes||[]).map(x=>x.target.join(' ')))})))"):
            print(page, n['t'][:40], '|', ' '.join(n['s'].split())[:150], '|', n['r'][:3])
