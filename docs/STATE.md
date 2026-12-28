# DOC-03 STATE: what is true today
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: everyone   Answers: what is true today
Classification: internal
Source of truth: the commands below
Current as of: 58256613, 2026-12-27 (test rows; counts as of cb151811)

## Build and tests
| Item | Value | Command | Date |
| --- | --- | --- | --- |
| Mobile tests | 1,656 passed, 0 failed | `npm test` in `mobile/` | 2026-12-23 |
| Mobile types | clean | `npm run typecheck` in `mobile/` | 2026-12-23 |
| Search index | up to date | `node scripts/build-search-index.js --check`, same export | 2026-12-27 |
| Static audit | **failed**: `html/financial-hub.html` loads `css/scoreboard.css`, which is not committed | `python3 tests/static_audit.py` on an export of `58256613` | 2026-12-27 |
| Search index | up to date | `node scripts/build-search-index.js --check`, same export | 2026-12-25 |
| Site and SML JavaScript | 710 passed, **9 failed**, 6 skipped | `node --test`, Node 24, same export | 2026-12-27 |
| Python without a browser | 386 passed, **2 failed** (the same broken link; index drift from the older committed index files), 1 skipped | `pytest`, same export | 2026-12-27 |
| Python browser suites | **not run**: all 77 skipped, the Playwright Chromium binary is missing. Last result 62 passed, 15 skipped on `14754f99` | the files named in `ci.yml` | 2026-12-27 |

The JavaScript failures are in `tests/ui-quality.test.js`, `message-safety.test.js` and `chart-fallback.test.js`, on committed code. On the same day, the working tree (163 files differing from that commit, being edited by other sessions) gave 713 passed, 1 failed (`no script or page takes today's date from UTC`), 0 skipped. So the nine are fixed there but not committed.

The counts below were measured again on `cb151811` on 2026-12-27 and had not changed.

## Since 2026-12-27 (reported by the agent logs, not re-run here)

- Full JavaScript suite: 810 tests, 809 passed; the one timeout (an iCloud-offloaded file) passed on re-run.
- All 91 calculators handle empty, zero, negative and very large inputs after a home loan page freeze fix.
- Docs checker: 0 errors, 33 warnings; 22 docs tests passed (run here, 2026-12-28).
- Nothing from the agent loop is committed or deployed.

Waiting on the owner: replace the voice key and clean the public history; stop the live site serving internal files; decide whether the repository stays public; router retraining data and threshold; review the new privacy wording.

## Versions
| Component | Version |
| --- | --- |
| Phone app | 1.4.2 (`mobile/app.json`), Expo SDK 57, React Native 0.86.3 |
| Router default | 0.5.1 (`sml/runtime/router_predict.py`) |
| Default cloud chat model | `google/gemini-2.5-flash-lite` (`api/chat.js`) |

## Counts other documents quote
| Count | Value |
| --- | --- |
| HTML pages | 127 (125 in `html/`, `index.html`, `login.html`), plus `404.html` added after the first count |
| Calculator pages | 90 in 9 categories |
| Stylesheets / JavaScript files under `js/` | 48 / 165 |
| Custom properties in `design-tokens.css` | 100 |
| Pages with `finos-widget` | 120 of 127 pages, 76 of 90 calculators |
| Backend folders in `services/` | 7, plus `voiceagent/` and `Porfolio Analyser/` |
| Environment variable names read by backends and `api/` | 63, see [ENV_SWITCHES](ops/ENV_SWITCHES.md) |

## Blockers
See [Ship readiness](quality/SHIP_READINESS.md).

## Environment notes
The disk was 99% full (7.4 GiB free) on 2026-12-23. iCloud was removing repository files, which stalled git and tests.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First stamp |
| 1.1 | 2026-12-25 | documentation engineer | Restamped, counts rechecked |
| 1.2 | 2026-12-25 | documentation engineer | Results on f3ed1e1c |
| 1.3 | 2026-12-27 | documentation engineer | Test results and counts on cb151811; other rows not re-read |
| 1.4 | 2026-12-27 | documentation engineer | Test results on 58256613 |
