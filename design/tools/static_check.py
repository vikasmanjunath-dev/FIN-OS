#!/usr/bin/env python3
"""Static page checks. Run from the site root: python3 design/tools/static_check.py [--list NAME]"""
import re, sys, glob, os, subprocess, collections
pages = ['index.html'] + sorted(glob.glob('html/*.html'))
pages += [p for p in ('login.html', '404.html') if os.path.exists(p)]
R = collections.defaultdict(list); titles = collections.defaultdict(list)
for f in pages:
    if os.stat(f).st_blocks == 0: R['offloaded'].append(f); continue
    raw = open(f, errors='ignore').read()
    if re.search(r'http-equiv=["\']refresh', raw[:1500], re.I) or len(raw) < 1500: continue
    s = re.sub(r'<(script|style)\b.*?</\1>|<!--.*?-->', '', raw, flags=re.S)
    def miss(k, cond):
        if cond: R[k].append(f)
    n = len(re.findall(r'<h1\b', s)); miss('h1-none', n == 0 and '<h1' not in raw); miss('h1-many', n > 1)
    miss('main', not re.search(r'<main\b|role=["\']main', s))
    miss('skip', not re.search(r'skip', raw, re.I) and 'ui.js' not in raw)
    miss('lang', not re.search(r'<html[^>]*\slang=', raw))
    miss('viewport', 'name="viewport"' not in raw)
    miss('zoom-blocked', bool(re.search(r'user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?["\',]', raw)))
    miss('description', not re.search(r'name=["\']description', raw))
    miss('og', 'og:title' not in raw)
    miss('theme-color', not re.search(r'name=["\']theme-color', raw))
    miss('img-alt', any('alt=' not in t for t in re.findall(r'<img\b[^>]*>', s)))
    miss('dead-hash', bool(re.search(r'<a\b[^>]*href=["\']#["\'](?![^>]*onclick)', s)))
    miss('no-base', 'css/base.css' not in raw)
    t = re.search(r'<title>(.*?)</title>', raw, re.S); titles[t.group(1).strip() if t else ''].append(f)
    for h in re.findall(r'<a\b[^>]*href=["\']([^"\'#?]+\.html)', s):
        if not h.startswith(('http', '/')) and not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(f), h))): R['broken-link'].append(f + ' -> ' + h)
for t, fs in titles.items():
    if len(fs) > 1: R['dup-title'].append(f'{t!r}: {len(fs)}')
if '--list' in sys.argv: print('\n'.join(R[sys.argv[sys.argv.index('--list') + 1]]))
else: print(len(pages), 'pages;', {k: len(v) for k, v in R.items()})
