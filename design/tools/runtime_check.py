#!/usr/bin/env python3
"""Every page at 320 px: overflow, script errors, weight, text at 200%, and keyboard focus visibility."""
import json, glob, os, pathlib, sys
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
FOCUS = """()=>{const e=document.activeElement;if(!e||e===document.body)return null;const sig=x=>{const c=getComputedStyle(x);return [c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0,c.boxShadow,c.borderColor,c.backgroundColor,c.color,c.textDecorationLine].join('|')};
const on=sig(e);const id=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ')[0];const r=e.getBoundingClientRect();
if(on.startsWith('true'))return {id,ok:true};e.blur();const off=sig(e);e.focus();return {id,ok:on!==off||!r.width}}"""
base = serve('.'); out = {}
part, total = (int(x) for x in sys.argv[1].split('/'))
pages = (['index.html', 'login.html', '404.html'] + sorted(glob.glob('html/*.html')))[part::total]
with sync_playwright() as p:
    ctx = p.chromium.launch().new_context(viewport={'width': 320, 'height': 700}, service_workers='block')
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) or any(h in r.request.url for h in ('tailwindcss', 'cdnjs', 'jsdelivr', 'fonts.g')) else r.abort())
    for f in pages:
        pg = ctx.new_page(); errs = []; size = [0]
        pg.on('pageerror', lambda e: errs.append(str(e)[:140]))
        pg.on('response', lambda r: size.__setitem__(0, size[0] + int(r.headers.get('content-length', 0))) if r.url.startswith(base) else None)
        try:
            pg.goto(f'{base}/{f}', wait_until='domcontentloaded', timeout=90000); pg.wait_for_timeout(1200)
            w = pg.evaluate('document.documentElement.scrollWidth')
            pg.evaluate("document.documentElement.style.fontSize='200%'"); w2 = pg.evaluate('document.documentElement.scrollWidth')
            pg.evaluate("document.documentElement.style.fontSize=''")
            bad = []; stuck = 0; prev = None
            for _ in range(30):
                pg.keyboard.press('Tab'); v = pg.evaluate(FOCUS)
                if v and not v['ok']: bad.append(v['id'])
                stuck = stuck + 1 if v and v['id'] == prev and '.' != v['id'][-1] else 0; prev = v and v['id']
            out[f] = {'w': w, 'w200': w2, 'errors': errs[:3], 'bytes': size[0], 'nofocus': sorted(set(bad))[:6], 'trap': stuck >= 8 and prev}
        except Exception as e:
            out[f] = {'fail': str(e)[:100]}
        pg.close()
json.dump(out, open(f'design/evidence/runtime_{part}.json', 'w'), indent=1)
