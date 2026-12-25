#!/usr/bin/env python3
"""Diagnose flagged pages: real focus traps (by element identity), focus styles, overflow culprits."""
import pathlib
exec(pathlib.Path('design/tools/audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.')
INFO = """()=>{const e=document.activeElement;if(!e||e===document.body)return null;if(!e.dataset.probe)e.dataset.probe=String(++window.__n||(window.__n=1));const c=getComputedStyle(e);
return {n:e.dataset.probe,id:(e.id||e.tagName+'.'+String(e.className).split(' ')[0]),o:c.outlineStyle+' '+c.outlineWidth,fv:e.matches(':focus-visible'),src:document.documentElement.dataset.focusSource||''}}"""
WIDE = """()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();if(r.right<=321||!r.width)return false;let p=e.parentElement;while(p&&p!==document.body){const o=getComputedStyle(p).overflowX;if(o!=='visible')return false;p=p.parentElement}return true}).slice(0,6).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+' '+Math.round(e.getBoundingClientRect().right))"""
with sync_playwright() as p:
    ctx = p.chromium.launch().new_context(viewport={'width': 320, 'height': 700}, service_workers='block')
    pg = ctx.new_page()
    for f in ['html/epf-tracker.html', 'html/nps-tracker.html', 'html/gold-tracker.html', 'html/ppf-tracker.html', 'html/calculators.html', 'html/ca-advisor.html', 'html/learn-analysis.html', 'login.html']:
        pg.goto(f'{base}/{f}', wait_until='domcontentloaded', timeout=60000); pg.wait_for_timeout(1200)
        seen = []; weak = {}
        for _ in range(45):
            pg.keyboard.press('Tab'); v = pg.evaluate(INFO)
            if not v: continue
            seen.append(v['n'])
            if v['o'].startswith('none') or v['o'].endswith(' 0px'): weak[v['id']] = (v['o'], v['fv'], v['src'])
        run = best = 1
        for a, b in zip(seen, seen[1:]): run = run + 1 if a == b else 1; best = max(best, run)
        print(f, 'distinct', len(set(seen)), 'longest-repeat', best, 'weak', list(weak.items())[:4])
    for f in ['index.html', 'html/learn-analysis.html']:
        pg.goto(f'{base}/{f}', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
        print(f, pg.evaluate('document.documentElement.scrollWidth'), pg.evaluate(WIDE))
