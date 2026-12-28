#!/usr/bin/env python3
"""Skip link, tab order, control edges, live regions, 200% zoom and browser-bar colour. Run from the folder holding site/."""
import types, glob, os, collections
m = types.ModuleType('r'); exec(open('site/design/tools/regress_runtime.py').read().split('part, of =')[0], m.__dict__)
from playwright.sync_api import sync_playwright
u = m.serve('site')
CORE = 'index.html login.html html/onboarding.html html/home.html html/dashboard.html html/tracker.html html/tax.html html/tools.html html/settings.html html/import.html'.split()
pages = sorted(['index.html', 'login.html'] + ['html/' + os.path.basename(f) for f in glob.glob('site/html/*.html')])
EDGE = r'''() => { const lum = c => { const v = c.slice(0, 3).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
 const rgba = s => { const n = (s.match(/[\d.]+/g) || []).map(Number); return n.length === 3 ? [...n, 1] : n; };
 const over = (top, under) => top.slice(0, 3).map((x, i) => x * top[3] + under[i] * (1 - top[3]));
 const bgOf = e => { const stack = []; for (let p = e; p; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c.length && c[3] > 0) stack.push(c); if (c[3] === 1) break; }
   let base = document.documentElement.getAttribute('data-theme') === 'light' ? [255, 255, 255] : [11, 13, 18]; for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base); return base; };
 const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
 let total = 0, weak = 0;
 for (const e of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),select,textarea')) {
   if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue; total++;
   const c = getComputedStyle(e), outer = bgOf(e.parentElement), fill = bgOf(e), edge = rgba(c.borderTopColor);
   const border = parseFloat(c.borderTopWidth) && edge[3] > 0 ? ratio(over(edge, outer), outer) : 1;
   if (Math.max(border, ratio(fill, outer)) < 3) weak++; }
 return [total, weak]; }'''
res = collections.defaultdict(list); edges = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 640, 'height': 400}, service_workers='block', reduced_motion='reduce'); c.add_init_script(m.SEED)
    for page in pages:                      # 640x400 = a 1280x800 window at 200% zoom
        pg = c.new_page(); pg.on('dialog', lambda d: d.dismiss())
        try:
            pg.goto(u + page, timeout=60000); pg.wait_for_timeout(2400)
            if 'http-equiv="refresh"' in open('site/' + page).read(): continue
            if pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth') > 1: res['zoom-sideways'].append(page)
            t, w = pg.evaluate(EDGE)
            if t: edges[page] = (t, w)
            pg.keyboard.press('Tab')
            first = pg.evaluate("(document.activeElement.textContent || '').trim().slice(0, 30)")
            if not first.lower().startswith('skip'): res['first-tab-not-skip'].append(page + ' "' + first[:14] + '"')
            else:
                pg.keyboard.press('Enter'); pg.wait_for_timeout(250); pg.keyboard.press('Tab')
                if not pg.evaluate("(() => { const a = document.querySelector('.finos-skip-link, .skip-link, #finos-skip-link'); const t = document.getElementById((a.getAttribute('href') || '#').slice(1)); const e = document.activeElement; return !!t && (t.contains(e) || !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)); })()"):
                    res['skip-does-not-move'].append(page)
        except Exception as e:
            res['failed'].append(page + ' ' + str(e)[:40])
        finally:
            pg.close()
    for page in CORE:
        pg = b.new_context(viewport={'width': 1280, 'height': 800}, service_workers='block', reduced_motion='reduce').new_page()
        pg.goto(u + page, timeout=60000); pg.wait_for_timeout(2500)
        seq = []
        for _ in range(40):
            pg.keyboard.press('Tab')
            seq.append(pg.evaluate("(() => { const e = document.activeElement; if (!e || e === document.body) return null; for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return null; const r = e.getBoundingClientRect(); return [r.top + scrollY, r.left]; })()"))
        pts = [x for x in seq if x]
        jumps = sum(1 for a, z in zip(pts, pts[1:]) if z[0] < a[0] - 300 and z[1] <= a[1] + 50)
        if jumps > 2: res['order-jumps'].append(page + ' ' + str(jumps))
        res['live-regions'].append(page.split('/')[-1][:-5] + ':' + str(pg.evaluate("document.querySelectorAll('[aria-live],[role=status],[role=alert]').length")))
        pg.evaluate("document.documentElement.setAttribute('data-theme', 'light')"); pg.wait_for_timeout(150)
        bar = pg.evaluate("(document.querySelector('meta[name=theme-color]') || {}).content")
        if bar and bar.lower() in ('#0b0d12', '#05070c', '#000000', '#040a1b'): res['bar-stays-dark'].append(page)
for k, v in res.items(): print(k, len(v), '|', ' ; '.join(v[:12]))
tot = sum(t for t, w in edges.values()); weak = sum(w for t, w in edges.values())
print('field edges under 3:1:', weak, 'of', tot, '| worst', sorted(((w, p.split('/')[-1]) for p, (t, w) in edges.items()), reverse=True)[:6])
