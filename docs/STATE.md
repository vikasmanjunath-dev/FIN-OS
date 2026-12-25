# DOC-03 STATE: what is true today
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: everyone   Answers: what is true today
Classification: internal
Source of truth: the commands below
Current as of: f20f7c0, 2026-12-23 (branch `main`, 283 commits, plus uncommitted Nov 22 work)

## Build and tests
| Item | Value | Command | Date |
| --- | --- | --- | --- |
| Mobile tests | 1,656 passed, 0 failed | `npm test` in `mobile/` | 2026-12-23 |
| Mobile types | clean | `npm run typecheck` in `mobile/` | 2026-12-23 |
| Search index | up to date | `npm run index:check` | 2026-12-23 |
| Site and SML JavaScript, first run | 657 passed, 2 failed (file read cancelled while iCloud fetched) | `npm test` | 2026-12-23 |
| Site and SML JavaScript, rerun | @@NODE@@ | `node --test tests/*.test.js sml/tests/js/*.test.js` | 2026-12-23 |
| Static audit | @@AUDIT@@ | `npm run audit` | 2026-12-23 |
| Python tests | @@PY@@ | `python3 -m pytest tests -q` | 2026-12-23 |

## Versions
| Component | Version |
| --- | --- |
| Phone app | 1.4.2 (`mobile/app.json`), Expo SDK 57, React Native 0.86.3 |
| Router default | 0.5.1 (`sml/runtime/router_predict.py`) |
| Default cloud chat model | `google/gemini-2.5-flash-lite` (`api/chat.js`) |

## Counts other documents quote
| Count | Value |
| --- | --- |
| HTML pages | 127 (125 in `html/`, `index.html`, `login.html`) |
| Calculator pages | 90 in 9 categories |
| Stylesheets / JavaScript files under `js/` | 48 / 163 |
| Custom properties in `design-tokens.css` | 100 |
| Pages with `finos-widget` | 120 of 127 pages, 76 of 90 calculators |
| Backend folders in `services/` | 7, plus `voiceagent/` and `Porfolio Analyser/` |
| Environment variable names read by backends and `api/` | 56 |

## Blockers
See [Ship readiness](quality/SHIP_READINESS.md).

## Environment notes
The disk was 99% full (7.4 GiB free) on 2026-12-23. iCloud was removing repository files, which stalled git and tests.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First stamp |
