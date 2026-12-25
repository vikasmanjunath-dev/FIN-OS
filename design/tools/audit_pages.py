#!/usr/bin/env python3
"""Run axe, overflow, console and target-size checks over every page, light and dark, at 390 and 1280.
Usage: audit_pages.py BASE_URL OUT_JSON [page ...]"""
import sys, json, glob, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

def serve(target):
    """Return a base URL: pass an http URL through, or serve a folder on a free local port."""
    if target.startswith('http'):
        return target.rstrip('/')
    import functools, http.server, threading
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    http.server.ThreadingHTTPServer.request_queue_size = 128
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=target))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_port}'

base, out = serve(sys.argv[1]), sys.argv[2]
pages = sys.argv[3:] or ['index.html'] + sorted('html/' + pathlib.Path(p).name for p in glob.glob(str(ROOT / 'html' / '*.html')))
AXE = (ROOT / 'node_modules/axe-core/axe.min.js').read_text()
PROBE = """() => {
  const d = document.documentElement;
  const small = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea')].filter(e => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!r.width || !r.height || s.visibility === 'hidden' || s.display === 'inline') return false;
    return r.width < 24 || r.height < 24;
  }).length;
  return {over: d.scrollWidth - d.clientWidth, h1: document.querySelectorAll('h1').length, small,
          skip: !!document.querySelector('a[href^="#"][class*=skip]'), main: !!document.querySelector('main,[role=main]')};
}"""
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    for theme in ('light', 'dark'):
        for w in (390, 1280):
            ctx = b.new_context(viewport={'width': w, 'height': 900}, color_scheme=theme, service_workers='block')
            ctx.add_init_script(f"try{{localStorage.setItem('finos-theme','{theme}');localStorage.setItem('theme','{theme}')}}catch(e){{}}")
            ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) or any(h in r.request.url for h in ('cdn.tailwindcss.com','cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.g')) else r.abort())
            for page in pages:
                pg = ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
                try:
                    pg.goto(f'{base}/{page}', wait_until='domcontentloaded', timeout=90000)
                    pg.wait_for_timeout(int(__import__("os").environ.get("SETTLE", "700")))
                    m = pg.evaluate(PROBE)
                    pg.add_script_tag(content=AXE)
                    m['axe'] = pg.evaluate("""async () => (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations
                        .map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,60).map(n=>n.target.join(' '))}))""")
                    m['errors'] = errs
                except Exception as e:
                    m = {'fail': str(e)[:200]}
                res.setdefault(page, {})[f'{theme}-{w}'] = m
                pg.close()
            ctx.close()
    b.close()
pathlib.Path(out).write_text(json.dumps(res, indent=1))
tot = {}
for runs in res.values():
    for m in runs.values():
        for v in m.get('axe', []):
            tot[v['id']] = tot.get(v['id'], 0) + v['n']
print('pages', len(res), 'axe nodes by rule', tot)
print('overflow pages', sorted({p for p, r in res.items() if any(m.get('over', 0) > 0 for m in r.values())}))
print('load failures', sorted({p for p, r in res.items() if any('fail' in m for m in r.values())}))
