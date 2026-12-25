#!/usr/bin/env python3
"""T05/T06: names for controls, real lists, focusable scroll regions. Idempotent."""
import re
def edit(f, fn):
    s = open(f, encoding='utf8').read(); n = fn(s)
    if n != s: open(f, 'w', encoding='utf8').write(n); print(f)
    else: print('NOCHANGE', f)
def attr(s, ident, extra):
    """add attributes to the tag carrying id=ident, unless its first one is already there"""
    key = extra.split('=')[0] + '='
    return re.sub(r'<[^<>]*\bid="%s"[^<>]*>' % ident,
                  lambda m: m.group(0) if key in m.group(0) else m.group(0).replace('id="%s"' % ident, 'id="%s" %s' % (ident, extra)), s)
def names(d):
    def f(s):
        for i, label in d.items(): s = attr(s, i, 'aria-label="%s"' % label)
        return s
    return f
edit('js/finos-epf-tracker.js', names({'epf-doj': 'Date of joining', 'epf-dob': 'Date of birth'}))
edit('html/options-intelligence.html', names({'g-spot': 'Spot price in rupees', 'g-strike': 'Strike price in rupees', 'g-dte': 'Days to expiry'}))
edit('html/settings.html', names({'themeSelect': 'Interface theme', 'aiLangSelect': 'Arya language', 'numberFormatSelect': 'Number format',
    'aiMemoryToggle': 'Arya memory', 'reduceMotionToggle': 'Reduce motion', 'highContrastToggle': 'High contrast'}))
edit('js/simulator-guide.js', lambda s: re.sub(r'<div (class="[^"]*\bw-32 list-disc[^"]*")>((?:\s*<li>.*?</li>)+\s*)</div>', r'<ul \1>\2</ul>', s, flags=re.S))
for f, cls, label in (('html/dna.html', 'visualizer glass', 'Money DNA visualiser'), ('html/life-wealth.html', 'scenario-menu', 'Scenarios')):
    edit(f, lambda s: s if 'class="%s" tabindex' % cls in s else s.replace('class="%s"' % cls, 'class="%s" tabindex="0" aria-label="%s"' % (cls, label)))
