#!/usr/bin/env python3
"""T02/T07: map undefined variables to real tokens; use the text-safe ink for success/info text."""
import re, glob, os, stat
SKIP = {'html/financial-hub.html','html/profile.html','html/tax.html','js/finos-api.js','js/finos-context.js','js/profile.js'}  # uncommitted work of others
VARS = {'bg-primary':'bg-main','border-glass':'border-soft','warning-orange':'color-warning'}
# Only the `color:` property (not background/border). Dark theme ink falls back to the same token.
INK = [(re.compile(r'(?<![-\w])color:(\s*)var\(--color-success(?:\s*,[^)]*)?\)'), r'color:\1var(--ok-ink, var(--color-success))'),
       (re.compile(r'(?<![-\w])color:(\s*)var\(--color-info(?:\s*,[^)]*)?\)'), r'color:\1var(--info-ink, var(--color-info))')]
for f in glob.glob('css/*.css')+glob.glob('js/*.js')+glob.glob('html/*.html')+['index.html']:
    if f in SKIP or (os.stat(f).st_flags & 0x40000000): continue  # skip iCloud-offloaded
    s = open(f, encoding='utf8').read(); n = s
    for a,b in VARS.items(): n = n.replace(f'var(--{a})', f'var(--{b})')
    for rx,rep in INK: n = rx.sub(rep, n)
    if n != s:
        open(f,'w',encoding='utf8').write(n); print(f)
