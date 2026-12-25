#!/usr/bin/env python3
"""Functions that delete user data: do they confirm or offer undo? Heuristic, review each hit."""
import re, glob, os
DEF = re.compile(r'^\s*(?:async\s+)?(?:function\s+)?((?:_)?(?:delete|remove|clear|reset|wipe)[A-Z]\w*)\s*\([^)]*\)\s*\{|^\s*(?:window\.)?((?:delete|remove|clear|reset|wipe)[A-Z]\w*)\s*[:=]\s*(?:async\s*)?(?:function)?\s*\(')
DATA = re.compile(r'setItem|removeItem|FinosStore|\.splice\(|\.filter\(|localStorage\.clear|\.delete\(')
for f in sorted(glob.glob('js/*.js') + glob.glob('html/*.html')):
    if os.stat(f).st_blocks == 0 and os.stat(f).st_size: print('offloaded', f); continue
    L = open(f, errors='ignore').read().split('\n')
    for i, l in enumerate(L):
        m = DEF.match(l)
        if not m: continue
        body = '\n'.join(L[i:i + 18])
        if DATA.search(body) and not re.search(r'confirm\w*\(|undo', body, re.I): print(f'{f}:{i+1} {m.group(1) or m.group(2)}')
