#!/usr/bin/env python3
"""Compare each page before and after: console errors, skip link, landmarks, h1, layout sizes, hidden text.
Usage (from the folder holding before/ and site/): regress_runtime.py PART OF  -> writes regress_PART.json"""
import sys, re, json, glob, os, functools, threading, http.server, socketserver, pathlib
from playwright.sync_api import sync_playwright

def serve(d):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class S(socketserver.ThreadingTCPServer):
        request_queue_size = 128; daemon_threads = True
    s = S(('127.0.0.1', 0), functools.partial(Q, directory=d))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % s.server_address[1]

norm = lambda e: re.sub(r'(127\.0\.0\.1|localhost):\d+', 'HOST', str(e))[:130]

JS = r'''() => {
 const box = {}, seen = {};
 for (const e of document.body.querySelectorAll('*')) {
  if (e.closest('svg,script,style,canvas')) continue;
  const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').slice(0, 20);
  const c = (e.className && e.className.baseVal === undefined) ? String(e.className).split(/\s+/)[0] : '';
  const k = e.tagName.toLowerCase() + (e.id ? '#' + e.id : c ? '.' + c : '') + (own ? '|' + own : '');
  if (!e.id && !c && !own) continue;
  seen[k] = (seen[k] || 0) + 1; const r = e.getBoundingClientRect();
  if (r.width) box[k + '~' + seen[k]] = [Math.round(r.width), Math.round(r.height)];
 }
 let hidden = 0;
 for (const e of document.body.querySelectorAll('h1,h2,h3,p,li,button,a,label,td')) {
  if (!e.textContent.trim() || !e.getClientRects().length) continue;
  for (let p = e; p; p = p.parentElement) if (getComputedStyle(p).opacity === '0' || (p === e && getComputedStyle(p).visibility === 'hidden')) { hidden++; break; }
 }
 const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
 return { box, hidden, h: document.documentElement.scrollHeight,
  skip: [...document.querySelectorAll('a[href^="#"]')].filter(a => /^skip/i.test(a.textContent.trim())).map(a => a.getAttribute('href')),
  dead: [...document.querySelectorAll('a[href^="#"]')].filter(a => /^skip/i.test(a.textContent.trim()) && !document.getElementById(a.getAttribute('href').slice(1))).length,
  main: [...document.querySelectorAll('main,[role=main]')].filter(vis).length,
  h1: [...document.querySelectorAll('h1')].filter(vis).length,
  desc: (document.querySelector('meta[name=description]') || {}).content || '' };
}'''
SEED = "let s=7;Math.random=()=>(s=(s*48271)%2147483647)/2147483647;"

part, of = int(sys.argv[1]), int(sys.argv[2])
pages = sorted(['index.html', 'login.html'] + ['html/' + os.path.basename(f) for f in glob.glob('site/html/*.html')])[part::of]
urls = {n: serve(n) for n in ('before', 'site')}
fn = 'regress_%d.json' % part; out = json.load(open(fn)) if os.path.exists(fn) else {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (390, 768, 1280):
        ctx = {n: b.new_context(viewport={'width': w, 'height': 800}, service_workers='block', reduced_motion='reduce') for n in urls}
        for c in ctx.values(): c.add_init_script(SEED)
        for page in pages:
            if '%s@%d' % (page, w) in out: continue
            r = {}
            for n, c in ctx.items():
                pg = c.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(norm(e)))
                pg.on('console', lambda m: m.type == 'error' and errs.append(norm(m.text + ' ' + (m.location or {}).get('url', ''))))
                pg.on('dialog', lambda d: d.dismiss())
                try:
                    pg.goto(urls[n] + page, wait_until='load', timeout=45000); pg.wait_for_timeout(1800)
                    r[n] = pg.evaluate(JS); r[n]['errs'] = sorted(set(errs))
                except Exception as e:
                    r[n] = {'fail': str(e)[:90]}
                pg.close()
            a, z = r['before'], r['site']
            if 'fail' in a or 'fail' in z:
                out['%s@%d' % (page, w)] = {'fail': a.get('fail') or z.get('fail')}; continue
            diff = [(k[:60], a['box'][k], z['box'][k]) for k in a['box'] if k in z['box'] and max(abs(a['box'][k][0]-z['box'][k][0]), abs(a['box'][k][1]-z['box'][k][1])) > 12]
            out['%s@%d' % (page, w)] = {'newerr': [e for e in z['errs'] if e not in a['errs']], 'skip': z['skip'], 'dead': z['dead'],
                'main': z['main'], 'h1': z['h1'], 'h10': a['h1'], 'hidden': [a['hidden'], z['hidden']], 'h': [a['h'], z['h']], 'n': len(diff), 'diff': diff[:8], 'desc': z['desc']}
            json.dump(out, open('regress_%d.json' % part, 'w'))
    b.close()
print('done', len(out))
