#!/usr/bin/env python3
"""Read structure (title, h1, headings, actions, forms) from every page into wireframes/pages.json."""
import json, glob, pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
JS = """()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&r.height&&s.visibility!=='hidden'&&s.display!=='none'};
const txt=e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').replace(/[^\\p{L}\\p{N}\\p{P}₹%+ ]/gu,'').trim();
const list=(q,n)=>[...new Set([...document.querySelectorAll(q)].filter(e=>vis(e)&&!e.closest('nav,.sidebar,aside,footer,#arya-sidebar-panel,.finos-bottom-nav,#floatBackBtn')).map(txt).filter(t=>t&&t.length<70))].slice(0,n);
return {title:document.title,h1:list('h1',1)[0]||'',heads:list('h2,h3',6),actions:list('button,a.btn,a[class*=btn],a[class*=cta],input[type=submit]',5),
 inputs:[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(vis).length,tables:[...document.querySelectorAll('table')].filter(vis).length,
 charts:[...document.querySelectorAll('canvas')].filter(vis).length}}"""
base = serve('.'); out = {}
with sync_playwright() as p:
    ctx = p.chromium.launch().new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) or 'tailwindcss' in r.request.url else r.abort())
    for f in ['index.html', 'login.html'] + sorted('html/' + pathlib.Path(x).name for x in glob.glob('html/*.html')):
        if not pathlib.Path(f).exists(): continue
        pg = ctx.new_page()
        try:
            pg.goto(f'{base}/{f}', wait_until='domcontentloaded', timeout=60000); pg.wait_for_timeout(700)
            m = pg.evaluate(JS); m['final'] = pg.url.replace(base + '/', ''); out[f] = m
        except Exception as e:
            out[f] = {'fail': str(e)[:80]}
        pg.close()
pathlib.Path('wireframes/pages.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
for f, m in out.items():
    n = f.replace('html/', '').replace('.html', '')
    if 'fail' in m: print(n, 'FAIL'); continue
    r = m['final'].split('?')[0]
    print(n, m['h1'][:45] or m['title'][:45], '/'.join(h[:22] for h in m['heads'][:3]), '/'.join(a[:18] for a in m['actions'][:3]), f"i{m['inputs']} t{m['tables']} c{m['charts']}" + ('' if r == f else ' ->' + r), sep='|')
