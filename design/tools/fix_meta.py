#!/usr/bin/env python3
"""Add missing description, Open Graph and theme-color tags; demote logo headings. Idempotent."""
import re, glob, os, html
DESC = {
 'ca-advisor': 'Invite a chartered accountant or advisor and share your tax dossier from FIN-OS.',
 'insurance-hub': 'List your insurance policies and find gaps in cover.',
 'options-intelligence': 'Work through a call or put options view step by step. Educational, not advice.',
 'real-estate': 'Compare buying with renting, true ownership cost and rental yield.',
 'scenarios': 'Run what-if money scenarios and see the effect on your plan.',
 'login': 'Sign in or create your FIN-OS account.'}
SKIPSTUB = lambda raw: len(raw) < 1500 or re.search(r'http-equiv=["\']refresh', raw[:1500], re.I)
n = dict(description=0, og=0, theme=0, h1=0)
for f in ['index.html'] + sorted(glob.glob('html/*.html')) + glob.glob('login.html'):
    if os.stat(f).st_blocks == 0: print('offloaded', f); continue
    raw = open(f, encoding='utf-8').read(); new = raw
    if SKIPSTUB(raw): continue
    name = os.path.basename(f)[:-5]; up = '' if f.count('/') == 0 else '../'
    t = re.search(r'<title>(.*?)</title>', new, re.S)
    if not t: print('no title', f); continue
    title = ' '.join(html.unescape(t.group(1)).split()); add = []
    d = re.search(r'<meta\s+name=["\']description["\']\s+content="([^"]*)"', new)
    desc = d.group(1) if d else DESC.get(name)
    if not re.search(r'name=["\']description', new) and desc:
        add.append(f'<meta name="description" content="{html.escape(desc)}">'); n['description'] += 1
    if 'og:title' not in new:
        add += [f'<meta property="og:type" content="website">', f'<meta property="og:site_name" content="FIN-OS">',
                f'<meta property="og:title" content="{html.escape(title)}">']
        if desc: add.append(f'<meta property="og:description" content="{desc}">')
        add.append(f'<meta property="og:image" content="{up}assets/og-image.png">'); n['og'] += 1
    if not re.search(r'name=["\']theme-color', new):
        add.append('<meta name="theme-color" content="#0B0D12">'); n['theme'] += 1
    if add: new = new[:t.end()] + '\n' + '\n'.join(add) + new[t.end():]
    # brand marks written as h1: keep their classes, stop them being page headings
    if name in ('investor-mindset', 'investor-profile', 'simulator-guide') and len(re.findall(r'<h1\b', new)) > 1:
        def dem(m):
            if re.search(r'text-(xl|2xl)\b', m.group(1)): n['h1'] += 1; return f'<div{m.group(1)}>{m.group(2)}</div>'
            return m.group(0)
        new = re.sub(r'<h1(\b[^>]*)>(.*?)</h1>', dem, new, flags=re.S)
    if new != raw: open(f, 'w', encoding='utf-8').write(new)
print(n)
