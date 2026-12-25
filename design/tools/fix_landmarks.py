#!/usr/bin/env python3
"""Skip link, main landmark and one h1 on the pages static_check.py flagged. Idempotent."""
import re
def edit(f, old, new, mark):
    s = open(f, encoding='utf-8').read()
    if mark in s: return
    n, k = re.subn(old, new, s, count=1)
    print(f, 'ok' if k else 'PATTERN NOT FOUND')
    open(f, 'w', encoding='utf-8').write(n)
SKIP = '\n<a class="finos-skip-link" href="#main">Skip to content</a>'
for p in ('download', 'fd-tracker', 'financial-calendar', 'net-worth', 'roadmap'):
    f = f'html/{p}.html'
    edit(f, r'(<body[^>]*>)', r'\1' + SKIP, 'finos-skip-link')
    edit(f, r'<main(?![^>]*\sid=)', '<main id="main"', 'id="main"')
for p in ('life-goals-planner', 'simulator-landing'):
    f = f'html/{p}.html'
    edit(f, r'<div class="page">', '<div class="page" role="main" id="main">', 'role="main"')
    edit(f, r'(<body[^>]*>)', r'\1' + SKIP, 'finos-skip-link')
for p, t in (('market-visualizer', 'Market visualizer'), ('simulator-landing', 'Simulator hub'), ('trading-brain', 'Trading brain')):
    edit(f'html/{p}.html', r'(<body[^>]*>)', rf'\1\n<h1 class="finos-sr-only">{t}</h1>', f'finos-sr-only">{t}<')
edit('html/markets.html', r'<h1 class="power-text">(.*?)</h1>', r'<h2 class="power-text">\1</h2>', '<h2 class="power-text">')
edit('html/know-your-finances.html', r'<h1>(NET REALITY PROTOCOL)</h1>', r'<h2>\1</h2>', '<h2>NET REALITY')
