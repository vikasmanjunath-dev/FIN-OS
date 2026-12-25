#!/usr/bin/env python3
"""grep that skips iCloud-offloaded files (reading them can hang). Usage: g.py REGEX FILE..."""
import os, re, sys
rx = re.compile(sys.argv[1])
for f in sys.argv[2:]:
    if not os.path.isfile(f): continue
    if os.stat(f).st_flags & 0x40000000: print('OFFLOADED', f); continue
    for n, l in enumerate(open(f, encoding='utf8', errors='ignore'), 1):
        if rx.search(l): print(f'{f}:{n}: {l.strip()[:150]}')
