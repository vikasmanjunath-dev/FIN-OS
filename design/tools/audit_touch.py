#!/usr/bin/env python3
"""Every page at 320x568 and 844x390: sideways scroll, content that cannot be reached, targets under 24px,
floating elements covering controls, click-only elements. Run from the folder holding site/ (or pass a site dir)."""
import sys, os, glob, types, collections
root = sys.argv[1] if len(sys.argv) > 1 else 'site'
m = types.ModuleType('r'); exec(open(root + '/design/tools/regress_runtime.py').read().split('part, of =')[0], m.__dict__)
from playwright.sync_api import sync_playwright
JS = r'''() => {
 const W = innerWidth, H = innerHeight, d = document.documentElement;
 const name = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]).slice(0, 34);
 const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || !r.height || c.visibility === 'hidden') return null;
   for (let p = e; p; p = p.parentElement) if (getComputedStyle(p).opacity === '0') return null; return r; };
 const pinned = e => { for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return p; return null; };
 const scrolls = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/auto|scroll/.test(c.overflowY + c.overflowX)) return true; } return false; };
 // WCAG 2.5.8 spacing exception: a small target passes if a 24px circle on it touches no other target
 const crowded = (e, r) => { const cx = r.left + r.width / 2, cy = r.top + r.height / 2; return [...document.querySelectorAll('a[href],button,input,select,textarea,[role=button]')].some(o => { if (o === e || o.contains(e) || e.contains(o)) return false; const q = shown(o); return q && Math.hypot(Math.max(q.left - cx, 0, cx - q.right), Math.max(q.top - cy, 0, cy - q.bottom)) < 12; }); };
 const out = { x: d.scrollWidth - d.clientWidth, stuck: [], small: [], covered: [], clickonly: [] };
 const noScroll = [d, document.body].some(e => /hidden|clip/.test(getComputedStyle(e).overflowY));
 for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[onclick]')) {
   const r = shown(e); if (!r || e.closest('.finos-skip-link,.skip-link')) continue;
   const fx = pinned(e), onX = r.right > 0 && r.left < W;
   if (!fx && onX && noScroll && !scrolls(e) && (r.bottom < 0 || r.top > H)) out.stuck.push(name(e));
   const inline = getComputedStyle(e).display === 'inline' && e.parentElement.textContent.trim().length > e.textContent.trim().length + 8;
   if (!inline && onX && !/checkbox|radio|range/.test(e.type) && (r.width < 24 || r.height < 24) && r.width > 1 && crowded(e, r)) out.small.push(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
   if (!fx && onX && r.top >= 0 && r.bottom <= H) { const t = document.elementFromPoint(Math.min(W - 1, r.left + r.width / 2), r.top + r.height / 2); const f = t && !e.contains(t) && !t.contains(e) && pinned(t); if (f) out.covered.push(name(f) + ' over ' + name(e)); }
   if (e.hasAttribute('onclick') && !e.matches('a[href],button,input,select,textarea,summary,label') && !e.hasAttribute('tabindex') && !/stopPropagation|event\.target/.test(e.getAttribute('onclick'))) out.clickonly.push(name(e));
 }
 return out; }'''
pages = sorted(['index.html', 'login.html', '404.html'] + ['html/' + os.path.basename(f) for f in glob.glob(root + '/html/*.html')])
u = m.serve(root); agg = collections.defaultdict(lambda: collections.defaultdict(set))
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((320, 568), (844, 390)):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', has_touch=True, reduced_motion='reduce'); c.add_init_script(m.SEED)
        for page in pages:
            pg = c.new_page(); pg.on('dialog', lambda x: x.dismiss())
            try:
                pg.goto(u + page, timeout=45000); pg.wait_for_timeout(2200); r = pg.evaluate(JS)
                if r['x'] > 1: agg['sideways'][str(w)].add(page[5:-5] or page)
                for k in ('stuck', 'small', 'covered', 'clickonly'):
                    for item in r[k]: agg[k][item].add('%s@%d' % (page.split('/')[-1][:-5], w))
            except Exception as e:
                agg['failed'][str(e)[:60]].add(page)
            pg.close()
        c.close()
for k in ('failed', 'sideways', 'stuck', 'clickonly', 'covered', 'small'):
    v = sorted(agg[k].items(), key=lambda t: -len(t[1]))
    print('##', k, len(v))
    for item, where in v[:14]: print('  ', item, len(where), ','.join(sorted(where)[:3]))
