#!/usr/bin/env python3
"""Tab through pages and list focused elements that show no visible focus indicator.
Usage: focus_probe.py BASE_URL OUT_JSON [page ...]"""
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
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=target))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_port}'

base, out = serve(sys.argv[1]), sys.argv[2]
pages = sys.argv[3:] or ['index.html'] + sorted('html/' + pathlib.Path(p).name for p in glob.glob(str(ROOT / 'html' / '*.html')))
# Compare the focused element (and its parent, for :focus-within) with its unfocused style.
SNAP = """() => { const e = document.activeElement; if (!e || e === document.body) return null;
  const pick = n => { const s = getComputedStyle(n); return [s.outlineStyle !== 'none' && s.outlineColor !== 'rgba(0, 0, 0, 0)' && parseFloat(s.outlineWidth) > 0 ? s.outline : '', s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join('|'); };
  const on = [pick(e), pick(e.parentElement || e)]; e.blur(); const off = [pick(e), pick(e.parentElement || e)];
  e.focus({focusVisible: true});
  const seen = on[0] !== off[0] || on[1] !== off[1];
  const name = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + e.classList[0] : '');
  return {name, seen}; }"""
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block', reduced_motion='reduce')
    ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
    for page in pages:
        pg = ctx.new_page()
        try:
            pg.goto(f'{base}/{page}', wait_until='domcontentloaded', timeout=45000)
            pg.wait_for_timeout(500)
            bad = set()
            for _ in range(40):
                pg.keyboard.press('Tab')
                pg.wait_for_timeout(30)
                m = pg.evaluate(SNAP)
                if m and not m['seen']:
                    bad.add(m['name'])
            if bad:
                res[page] = sorted(bad)
        except Exception as e:
            res[page] = ['FAIL ' + str(e)[:120]]
        pg.close()
    b.close()
pathlib.Path(out).write_text(json.dumps(res, indent=1))
count = {}
for names in res.values():
    for n in names:
        count[n] = count.get(n, 0) + 1
print('pages with an invisible focus', len(res), 'of', len(pages))
for n, c in sorted(count.items(), key=lambda x: -x[1])[:30]:
    print(c, n)
