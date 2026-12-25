#!/usr/bin/env python3
"""T06: text-contrast fixes. Idempotent."""
MARK = '/* a11y-contrast 2026-12 */'
def append(f, css, in_html=False):
    s = open(f, encoding='utf8').read()
    if MARK in s: return
    block = f'{MARK}\n{css}\n'
    s = s.replace('</head>', f'<style>\n{block}</style>\n</head>', 1) if in_html else s.rstrip('\n') + '\n\n' + block
    open(f, 'w', encoding='utf8').write(s); print(f)
def sub(f, old, new):
    s = open(f, encoding='utf8').read()
    if old in s: open(f, 'w', encoding='utf8').write(s.replace(old, new, 1)); print(f)
    elif new not in s: print('MISSING', f, old)
append('css/trading-simulator.css', '.guide-step, [data-theme="light"] .guide-step { color: var(--text-muted); }')
append('css/cryptodetail.css', '.toc-link.active { color: var(--purple-ink, var(--crypto-purple)); }')
append('css/finances.css', '/* status text must not blink or fade */\n.term-status { animation: none; }')
append('css/stock-platform.css', '.qs-tiny.pulse { animation: none; opacity: 1; }')
append('html/investor-mindset.html', '[data-theme="light"] .text-neonTeal { color: var(--ok-ink); }', True)
append('html/life-goals-planner.html', '''[data-theme="light"] .hero p { color: var(--text-secondary); }
[data-theme="light"] .hero-badge { color: var(--ok-ink); }
[data-theme="light"] .hero h1 { background: none; -webkit-text-fill-color: var(--text-primary); }
[data-theme="light"] .page a[style*="rgba(255,255,255,.55)"] { color: var(--text-secondary) !important; border-color: var(--border-medium) !important; }''', True)
sub('html/investor-profile.html', 'background:#4F7CFF;color:#fff;font-weight:700;', 'background:var(--accent-fill,#4F7CFF);color:#fff;font-weight:700;')
append('html/simulator-guide.html', '''[data-theme="light"] [class*="bg-[#141418]"], [data-theme="light"] [class*="bg-[#0a0a0c]"], [data-theme="light"] .bg-black\\/50 { background: var(--bg-surface) !important; border-color: var(--border-soft) !important; }
[data-theme="light"] h4.text-white { color: var(--text-primary) !important; }
[data-theme="light"] .text-gray-400 { color: var(--text-secondary) !important; }''', True)
