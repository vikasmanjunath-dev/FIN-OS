#!/usr/bin/env python3
"""Count design and copy patterns with file:line evidence. Writes design/evidence/patterns.json."""
import re, glob, os, json, collections
PAT = {
 'gradient': r'(linear|radial|conic)-gradient\(',
 'glow-shadow': r'(box|text)-shadow\s*:\s*0 0 \d{2,}px',
 'gradient-text': r'background-clip\s*:\s*text',
 'glass-blur': r'backdrop-filter\s*:\s*blur',
 'buzzword': r'>[^<]{0,80}\b(unlock|supercharge|seamless|empower|revolutioni[sz]e|game-changing|world-class|god mode|quantum)\b',
 'invented-proof': r'>[^<]{0,80}(trusted by|\d[\d,]*\+ (users|investors|members)|testimonial|#1 )',
 'random-data': r'Math\.random\(\)',
 'guaranteed': r'>[^<]{0,80}guaranteed (return|profit)',
 'delete-call': r'(localStorage\.clear\(\)|\.removeItem\()',
}
files = [f for f in glob.glob('css/*.css') + glob.glob('html/*.html') + glob.glob('js/*.js') + ['index.html', 'login.html'] if os.path.exists(f)]
hits = collections.defaultdict(list); skipped = []
for f in files:
    if os.stat(f).st_blocks == 0 and os.stat(f).st_size: skipped.append(f); continue
    for i, line in enumerate(open(f, errors='ignore'), 1):
        for k, p in PAT.items():
            if re.search(p, line, re.I): hits[k].append(f'{f}:{i}')
json.dump({'hits': hits, 'skipped': skipped}, open('design/evidence/patterns.json', 'w'), indent=1)
for k in PAT:
    c = collections.Counter(h.rsplit(':', 1)[0] for h in hits[k])
    print(f'{k}: {len(hits[k])} in {len(c)} files; top', [f'{a}={b}' for a, b in c.most_common(3)])
print('skipped offloaded:', len(skipped))
