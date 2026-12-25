#!/usr/bin/env python3
"""LCP, CLS, weight and 200%-zoom reflow on core pages, before and after. Run from the folder holding before/ and site/."""
import types, statistics
m = types.ModuleType('r'); exec(open('site/design/tools/regress_runtime.py').read().split('part, of =')[0], m.__dict__)
from playwright.sync_api import sync_playwright
u = {n: m.serve(n) for n in ('before', 'site')}
PAGES = ['index.html', 'login.html'] + ['html/%s.html' % p for p in 'onboarding home dashboard tracker tax tools settings import'.split()]
OBS = "window.__l=0;window.__c=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__l=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__c+=e.value}).observe({type:'layout-shift',buffered:true});"
with sync_playwright() as p:
    b = p.chromium.launch()
    def run(n, page, w, throttle):
        c = b.new_context(viewport={'width': w, 'height': 800}, service_workers='block'); c.add_init_script(OBS + m.SEED); pg = c.new_page()
        if throttle: c.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
        try:
            pg.goto(u[n] + page, wait_until='load', timeout=90000); pg.wait_for_timeout(2500)
            return pg.evaluate("[window.__l, window.__c, document.documentElement.scrollWidth-document.documentElement.clientWidth, (document.querySelector('form')||document.body).getBoundingClientRect().top]")
        finally: c.close()
    print('page | LCP ms before/after | CLS before/after | overflow px at 640 and 320, before/after')
    for page in PAGES:
        if not __import__('os').path.exists('before/' + page): continue
        r = {n: [] for n in u}
        for i in range(3):
            for n in u: r[n].append(run(n, page, 390, True))
        med = lambda n, i: statistics.median(x[i] for x in r[n])
        ov = {n: [run(n, page, w, False)[2] for w in (640, 320)] for n in u}
        print('%s | %d/%d | %.3f/%.3f | %s/%s' % (page.split('/')[-1][:-5], med('before', 0), med('site', 0), med('before', 1), med('site', 1), ov['before'], ov['site']), flush=True)
    for w in (768, 1024):
        for n in u:
            x = run(n, 'login.html', w, False); print('login', w, n, 'overflow', x[2], 'form top', int(x[3]))
