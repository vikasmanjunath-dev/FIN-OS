#!/usr/bin/env python3
"""svh fallback, narrower 'transition: all' in shared CSS, decimal keyboards. Idempotent.
Skips files that hold someone else's uncommitted work."""
import re, glob, os
SKIP = {'html/financial-hub.html', 'html/profile.html', 'html/tax.html'}
PROPS = 'color, background-color, border-color, opacity, transform, box-shadow, filter'
SIZEY = re.compile(r'bar|fill|progress|meter|panel|drawer|sidebar|accordion|expand|collaps|width|height', re.I)
n = dict(svh=0, transition=0, inputmode=0, offloaded=0)
def svh(s):
    s, k = re.subn(r'(min-height\s*:\s*)100vh(\s*(!important)?\s*;)(?!\s*min-height\s*:\s*100svh)', r'\g<1>100vh\2 \g<1>100svh\2', s); n['svh'] += k; return s
def narrow(s):
    def rule(m):
        sel, body = m.group(1), m.group(2)
        if 'transition-property' in body or SIZEY.search(sel) or re.search(r'(?<![-\w])(width|height|max-height)\s*:\s*0', body): return m.group(0)
        new, k = re.subn(r'(transition\s*:\s*all\b[^;{}]*)(;|$)', lambda d: f"{d.group(1)}; transition-property: {PROPS}{' !important' if '!important' in d.group(1) else ''}{d.group(2)}", body.rstrip(), count=1)
        n['transition'] += k
        return f'{sel}{{{new}{body[len(body.rstrip()):]}}}' if k else m.group(0)
    return re.sub(r'([^{}]+)\{([^{}]*transition\s*:\s*all[^{}]*)\}', rule, s)
for f in glob.glob('css/*.css') + glob.glob('html/*.html') + ['index.html', 'login.html']:
    if f in SKIP or not os.path.exists(f): continue
    if os.stat(f).st_blocks == 0: n['offloaded'] += 1; continue
    s = open(f, encoding='utf-8').read(); new = svh(s)
    if f.endswith('.css'): new = narrow(new)
    else:
        def mode(m):
            if 'inputmode' in m.group(0): return m.group(0)
            n['inputmode'] += 1; return m.group(0).replace('type="number"', 'type="number" inputmode="decimal"')
        new = re.sub(r'<input\b[^>]*type="number"[^>]*>', mode, new)
    if new != s: open(f, 'w', encoding='utf-8').write(new)
print(n)
