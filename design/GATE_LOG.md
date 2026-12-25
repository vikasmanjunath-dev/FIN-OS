# Gate log

## 24 Dec 2026

| Check | Result |
| --- | --- |
| axe WCAG 2.2 AA rules, 128 pages, light and dark, 390 and 1280 px | 0 failing elements (127 pages in one full run, `news.html` re-run after its fix); 0 overflow |
| JavaScript tests (`tests/`, `sml/tests/js/`) | 675 pass, 0 fail |
| Python tests (`tests/`) | 859 pass, 1 skipped, 1 fail: `test_privacy_ui` expects 3 consent boxes, the page shows 4 after another session's uncommitted `actions` work |
| Project static audit | pass |
| Wireframe gates G1 to G12 | all pass, 4 wording warnings |
| Landing first paint, 390 px, local headless | 2268 ms before, 96 ms after |

Runs were made from a copy of the site outside iCloud, because offloaded files hung the originals. Python: first full run 853 pass, 7 fail; 5 passed on rerun (load), 1 passed with the current `voiceagent` code.

## Method changes that affect comparison with 23 Dec

- The audit now waits 4 s before measuring. At 0.7 s it measured pages mid-animation, and the landing page while it was hidden.
- `login.html` and `404.html` are now in the audit.
