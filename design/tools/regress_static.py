#!/usr/bin/env python3
"""Regression probes for the design pass: charset position, duplicate meta, keypads that cannot type a minus,
narrowed transitions that now snap, extra themes. Run from the site root."""
import re, glob, os, collections
P = 'color background-color border-color border opacity transform box-shadow filter background outline text-decoration cursor content z-index pointer-events border-left-color border-top-color border-bottom-color fill-opacity'.split()
local = lambda f: os.stat(f).st_blocks > 0
pages = [f for f in ['index.html', 'login.html', '404.html'] + glob.glob('html/*.html') if local(f)]
for f in pages:
    b = open(f, 'rb').read(); i = b.lower().find(b'charset=')
    if i < 0 or i > 1000: print('CHARSET', f, i)
    s = b.decode('utf-8', 'ignore'); s2 = re.sub(r'<script.*?</script>', '', s, flags=re.S)
    for k in ('name="description"', 'property="og:title"', 'name="theme-color"'):
        if s2.count(k) > 1: print('DUPMETA', f, k)
    for t in re.findall(r'<input\b[^>]*inputmode="decimal"[^>]*>', s):
        if re.search(r'min="-|value="-|id="[^"]*(change|delta|return|growth|pnl|profit|adjust|diff|shock|cut|hike)[^"]*"', t, re.I): print('MINUS', f, t[:110])
css = {f: re.sub(r'/\*.*?\*/', '', open(f).read(), flags=re.S) for f in glob.glob('css/*.css') if local(f)}
rules = [(f, ' '.join(sel.split()), body) for f, s in css.items() for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', s)]
for f, sel, body in rules:
    if 'transition-property: color, background-color' not in body: continue
    base = [x.strip() for x in sel.split(',')]
    lost = set()
    for f2, s2, b2 in rules:
        for x in (y.strip() for y in s2.split(',')):
            if any(x != z and re.fullmatch(re.escape(z) + r'(:hover|:focus[\w-]*|:active|:checked|\.[\w-]+|\[[^\]]+\])+', x) for z in base):
                lost |= {p for p in re.findall(r'(?:^|;)\s*([a-z-]+)\s*:', b2) if p not in P and not p.startswith('-')}
    lost -= {'transition', 'animation', 'font-weight', 'display', 'visibility', 'font-family', 'text-shadow', 'backdrop-filter', '-webkit-backdrop-filter'}
    if lost: print('SNAPS', f, sel[:60], sorted(lost))
th = collections.Counter(m for s in css.values() for m in re.findall(r'\[data-theme="?([\w-]+)', s)); print('THEMES', dict(th))
print('OFFLOADED', sum(not local(f) for f in glob.glob('css/*.css') + glob.glob('html/*.html')))
