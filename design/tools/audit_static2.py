#!/usr/bin/env python3
"""File-only checks for round two. Run from the site root. Prints one line per failing check: count and examples."""
import re, glob, os, json, collections
pages = ['index.html', 'login.html', '404.html'] + sorted(glob.glob('html/*.html'))
src = {f: open(f, encoding='utf-8', errors='ignore').read() for f in pages}
body = {f: re.sub(r'<(script|style)\b.*?</\1>|<!--.*?-->', '', s, flags=re.S) for f, s in src.items()}
redirect = {f for f, s in src.items() if 'http-equiv="refresh"' in s}
out = collections.defaultdict(list)
def add(k, f, d=''): out[k].append((f.replace('html/', '').replace('.html', '') + ' ' + d).strip()[:70])
titles = collections.defaultdict(list)
for f, s in body.items():
    full = src[f]
    if f in redirect: continue
    for t in re.findall(r'<(?:div|span|li|tr|td|section|p)\b[^>]*\sonclick="[^"]*"[^>]*>', s):
        if 'tabindex' not in t and 'role=' not in t and 'stopPropagation' not in t and 'event.target' not in t: add('clickable-not-keyboard', f, t[:40])
    if re.search(r'tabindex="[1-9]', s): add('positive-tabindex', f)
    if re.search(r'<(input|textarea|select)\b[^>]*\sautofocus', s): add('autofocus', f)
    lv = [int(x) for x in re.findall(r'<h([1-6])\b', s)]
    if any(b - a > 1 for a, b in zip(lv, lv[1:])): add('heading-skip', f)
    for t in re.findall(r'<img\b[^>]*>', s):
        if not re.search(r'\salt=', t): add('img-no-alt', f, t[:40])
        if not (re.search(r'\swidth=', t) and re.search(r'\sheight=', t)) and 'style=' not in t: add('img-no-size', f, t[:50])
    for t in re.findall(r'<input\b[^>]*>', s):
        ty = (re.search(r'type="(\w+)"', t) or [0, 'text'])[1]; key = ' '.join(re.findall(r'(?:id|name|placeholder)="([^"]*)"', t)).lower()
        if ty in ('email', 'password') and 'autocomplete=' not in t: add('no-autocomplete', f, key[:30])
        if ty == 'text' and re.search(r'e-?mail', key): add('email-type', f, key[:30])
        if ty == 'text' and re.search(r'phone|mobile number', key): add('tel-type', f, key[:30])
    for form in re.findall(r'<form\b.*?</form>', s, flags=re.S):
        for t in re.findall(r'<button\b[^>]*>', form):
            if 'type=' not in t: add('button-no-type', f, t[:40])
    for t in re.findall(r'<a\b[^>]*href="#"[^>]*>', s):
        if 'onclick' not in t and 'data-' not in t and 'id=' not in t and 'class=' not in t: add('dead-hash-link', f, t[:40])
    for t in re.findall(r'<a\b[^>]*target="_blank"[^>]*>', full):
        if not re.search(r'rel="[^"]*(noopener|noreferrer)', t): add('blank-no-noopener', f, t[:50])
    head = full.split('</head>')[0]
    n = len([t for t in re.findall(r'<script\b[^>]*\bsrc=[^>]*>', head) if not re.search(r'\b(defer|async)\b|type="module"', t)])
    if n > 2: add('blocking-scripts>2', f, str(n))
    for t in re.findall(r'fonts\.googleapis\.com/css2?\?[^"\']*', head):
        if 'display=swap' not in t: add('font-no-swap', f)
    if 'fonts.googleapis' in head and 'preconnect' not in head: add('no-preconnect', f)
    if not re.search(r"data-theme|theme[-\w]*boot|finos-theme|vault-boot", head): add('theme-after-paint', f)
    if 'color-scheme' not in full: add('no-color-scheme', f)
    if 'rel="icon"' not in head and "rel='icon'" not in head: add('no-favicon', f)
    if 'rel="manifest"' not in head: add('no-manifest', f)
    if 'safe-area-inset' in full and 'viewport-fit=cover' not in head: add('safe-area-no-viewport-fit', f)
    text = re.sub(r'<[^>]+>', ' ', s)
    m = re.search(r'lorem ipsum|\bTODO\b|\bFIXME\b|\bTBD\b', text)
    if m: add('placeholder-text', f, m[0])
    titles[(re.search(r'<title>(.*?)</title>', full, re.S) or [0, ''])[1].strip()].append(f)
for t, fs in titles.items():
    if len(fs) > 1 or not t: add('duplicate-title', fs[0], f'{t[:30]} x{len(fs)}')
brand = collections.Counter(m for t in titles for m in re.findall(r'FIN[\s•.\-·]{0,3}OS|Fin[\-\s]?OS|FinOS', t)); print('brand in titles', dict(brand))
for k, v in sorted(out.items()): print(f'{k}: {len(v)} | ' + ' ;; '.join(v[:5]))
