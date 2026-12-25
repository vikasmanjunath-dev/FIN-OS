#!/usr/bin/env python3
"""Hold blocks that scripts push around until the page is filled, to stop layout shift. Idempotent. Run from the site root."""
import sys
LEARN = 'commodity crypto debt equity etf fno forex mf money-market'.split()
PAGES = {'learn-%s' % n: '#scrollContainer' for n in LEARN}
PAGES.update({'learn-%s' % n: '.content-wrapper' for n in 'analysis fundamental indicators metrics technical'.split()})
PAGES.update({'equitydetail': '#scrollContainer', 'budget-forecast': '.config-panel', 'epf-tracker': '.epf-tabs, .epf-tabs ~ *',
  'financial-calendar': '#fc-summary-mount, #fc-summary-mount ~ *', 'gold-tracker': '#gt-price-mount, #gt-price-mount ~ *', 'insurance-hub': 'main section',
  'know-your-finances': '#inputSection', 'portfolio': '#uploadSection', 'net-worth': '#nw-tabs ~ *', 'salary-optimizer': '.so-tabs, .so-panel'})
for page, sel in PAGES.items():
    p = 'html/%s.html' % page; s = open(p).read()
    if 'finos-reveal' in s: continue
    style = ('<style>/* Scripts add to this page after it appears. Keep what they push around unseen until then; the animation\n'
             '   reveals it anyway if a script fails. */\n'
             'body:not([data-filled]) :is(%s) { visibility: hidden; animation: finos-reveal 0s 2s forwards; }\n'
             '@keyframes finos-reveal { to { visibility: visible; } }</style>\n') % sel
    script = "<script>document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { document.body.setAttribute('data-filled', ''); }, 0); });</script>\n"
    s = s.replace('</head>', style + '</head>', 1); i = s.rfind('</body>')
    open(p, 'w').write(s[:i] + script + s[i:]); print(page, end=' ')
