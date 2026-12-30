# FIN-OS release tracker
Updated 2026-12-28. Owns state for the release. Backlog detail stays in `docs/ops/OPEN-ITEMS.md` / `PENDING.md` (U-ids), SML in `sml/TRACKER.md`.
⬜ todo · 🟦 doing · ✅ done · 🟥 blocked · ⏸ parked. A = agent, You = owner. Run from repo root.

## Progress (by task count)
| M0 | M1 | M2 | M3 | M4 | M5 | Total |
|---|---|---|---|---|---|---|
| 9/12 | 26/56 | 17/49 | 3/13 | 5/8 | 3/8 | **63/146** |

## Tasks
| ID | M | Task | Type | Pri | Est h | Status | Deps | Acceptance | Traces→ |
|---|---|---|---|---|---|---|---|---|---|
| T-001 | M0 | `.vercelignore` as allowlist; `tests/test_deploy_surface.py` | A | P0 | 1 | ✅ (not deployed) | — | pytest passes: no `.pem .sql .md` or service source in publish set; `js/sml/**`, `api/chat.js` still included | KR1.1,R-001 |
| T-002 | M0 | untrack voice key, cert, chroma DB; add to `.gitignore` | A | P0 | 1 | ✅ committed; key still in public git history | — | `git ls-files voiceagent \| grep -E 'pem\|chroma'` empty | TH-01,TH-09 |
| T-003 | M0 | delete + regenerate voice key (public in git history, localhost-only cert) | You | P0 | 1 | ✅ 12-29 (A, owner approved) | T-001,002 | key differs from `5aab3220`; matches cert; SAN 127.0.0.1, localhost | TH-01,KR1.1 |
| T-004 | M0 | `scripts/probe_exposure.sh <url>` over TH-01/02 paths | A | P0 | 1 | ✅ | — | exit 0 only if all 404 | KR1.1 |
| T-005 | M0 | run SQL: profiles_rls, core_tables, holdings, tracker_snapshot, delete_account | You | P0 | 3 | ⬜ | — | no SQL errors (U1,U9) | TH-03,R-002 |
| T-006 | M0 | `scripts/probe_rls.py`: anon read per table | A | P0 | 2 | ✅ run: profiles LEAK, 13 rows | — | exit 0 = 6/6 return 0 rows or 401 | KR1.2 |
| T-007 | M0 | group uncommitted work (`scripts/group-uncommitted.py`), draft messages; owner commits | A+You | P0 | 3+1 | ⬜ | T-002 | `git status --short` empty | R-009 |
| T-008 | M0 | inspect chroma DB content; report personal data; owner decides history purge | A+You | P1 | 1+.5 | ⬜ | — | written yes/no + decision D-row | TH-09 |
| T-101 | M1 | real sign-up, sign-in, sync, delete on web + phone | You | P0 | 2 | ⬜ | T-005 | all 4 pass, both clients | KR2.1 |
| T-102 | M1 | `js/finos-actions.js` + calls from log/import/budget/goal/plan/score | A | P0 | 8 | ✅ | — | `node --test tests/actions.test.js`; no amounts stored | KR3.1,D-101 |
| T-103 | M1 | `supabase/usage_weekly.sql`, consent-gated upsert, `finos-privacy.js` flow | A | P0 | 6 | 🟦 SQL+consent+sync done | T-102,101 | privacy + RLS tests pass; no consent → 0 requests | KR3.1,M1 |
| T-104 | M1 | run usage SQL | You | P0 | .5 | ⬜ | T-103 | T-006 covers 7/7 | KR3.1 |
| T-105 | M1 | same counting in `mobile/lib/` | A | P1 | 6 | 🟦 built by 2nd session, unverified | T-103 | `cd mobile && npm test` | KR3.1 |
| T-106 | M1 | `scripts/wama.sql`: WAMA, activation, W4 | A | P0 | 4 | ✅ not run on a DB | T-103 | seeded fixture gives expected 3 numbers | KR3.2-3.4 |
| T-107 | M1 | CI: full `python -m pytest tests`, mobile test/typecheck/lint | A | P1 | 6 | 🟦 built by 2nd session, unverified | T-007 | green run on PR | M1 |
| T-201 | M2 | voice agent verifies Supabase JWT, ignores client `user_id` | A | P1 | 6 | 🟦 built by 2nd session, unverified | T-101 | `tests/test_security_voiceagent.py` rejects forged id | TH-07,KR1.3 |
| T-202 | M2 | `api/chat.js` requires JWT; owner adds firewall rate rule; OpenRouter month cap | A+You | P1 | 4+1 | 🟦 built by 2nd session, unverified | T-101 | no token → 401; `tests/test_security_api_chat.py` | TH-04,D-104 |
| T-203 | M2 | remove "most complete" claim; scope privacy wording (CL-03/04) | A | P1 | 3 | 🟦 built by 2nd session, unverified | — | grep finds neither claim | R-003 |
| T-204 | M2 | `pip-audit` + `npm audit` in CI | A | P2 | 4 | 🟦 CI job written, not run | T-107 | 0 high/critical or listed exception | M2 |
| T-205 | M2 | operator name, grievance officer, counsel review (start 12-28) | You | P0 | 8 | ⬜ | — | details + reviewed text received | R-003,A-105 |
| T-206 | M2 | fill `ENTITY` (`mobile/lib/privacy.ts`), web privacy/terms | A | P0 | 3 | ⬜ | T-205 | no "Not set yet"; `tests/test_privacy_ui.py` | M2 |
| T-207 | M2 | first session → 1 money action in ≤3 taps from Home | A | P1 | 6 | ⬜ | T-102 | Playwright path passes at 375 px | KR3.2,K-5 |
| T-208 | M2 | CA confirms property/gold tax wording; 5 user interviews | You | P1 | 2 | ⬜ | — | written answers | R-006,A-101 |
| T-209 | M2 | fix `js/finos-windfall.js`, `finos-gold-tracker.js` wording | A | P1 | 2 | ⬜ | T-208 | `node --test tests/tax-consistency.test.js` | R-006 |
| T-210 | M2 | `.github/workflows/probe.yml` every 30 min (§11) | A | P1 | 4 | 🟦 built by 2nd session, unverified | T-004,202 | forced failure sends alert | R-010 |
| T-211 | M2 | weekly encrypted dump script + restore drill | A+You | P1 | 4+1 | 🟦 built by 2nd session, unverified | T-005 | restored row counts match; dump not in repo | R-002 |
| T-301 | M3 | checklist on low-end Android + iPhone Safari | You | P0 | 6 | ⬜ | M2 | results file committed | KR2.2,R-005 |
| T-302 | M3 | fix device P0/P1 (split into ≤8 h rows) | A | P0 | 8 | ⬜ | T-301 | retest pass | KR2.2 |
| T-303 | M1 | fluent Hindi reader over live strings | You | P2 | 6 | ⬜ | — | verdict sheet (U5,U10,U16) | R-003 |
| T-304 | M1 | compliance reader: tax/insurance/invest/scam text | You | P1 | 4 | ⬜ | — | verdicts; reject items removed | R-006 |
| T-305 | M3 | if T-303 late: label Hindi "beta" | A | P2 | 2 | ⬜ | T-303 | label visible in Hindi mode | K-2 |
| T-306 | M3 | recruit (from 01-01) and run 20 beta users | You | P0 | 8 | ⬜ | T-206,103 | 20 ids in usage table | KR2.3,R-007 |
| T-307 | M3 | triage beta feedback daily | A | P1 | 4 | ⬜ | T-306 | every item has P-level | M3 |
| T-401 | M4 | rehearse rollback; run release runbook on preview | A | P0 | 3 | ⬜ | T-302 | rollback <5 min recorded | M4 |
| T-402 | M4 | signed APK, release, `html/download.html` | You | P1 | 3 | ⬜ | T-302 | checksum matches download | D-102 |
| T-403 | M4 | go/no-go vs `goals.md` K-2 + checklist | You | P0 | 2 | ⬜ | all | signed decision row | KR1.3 |
| T-501 | M5 | weekly WAMA review; K-4 on 03-31 | A+You | P1 | 1/wk | ⬜ | T-403 | dated row per week | KR3.3,K-4 |
| T-009 | M0 | deploy check: CI step running `tests/test_deploy_surface.py` | A | P0 | 1 | ✅ ci.yml full pytest includes it; CI not run | T-007 | step green | KR1.1 |
| T-010 | M0 | scan tracked files for other secrets (`git ls-files` + key patterns) | A | P0 | 2 | ✅ 2nd session: 2 doc placeholders only | — | report of 0 hits or listed paths | R-001 |
| T-011 | M0 | `docs/security` note: exposure window, what leaked, what to rotate | A | P1 | 2 | ✅ docs/security/EXPOSURE_2026-12.md | — | every probed path listed | R-001 |
| T-012 | M0 | public-key audit: list every key in `js/`; confirm each is publishable | A | P0 | 2 | ✅ anon key only | — | table: key, scope, verdict | R-001,R-002 |
| T-108 | M1 | call `FinosActions.record` from log, import, budget, goal, plan, score pages | A | P0 | 6 | 🟦 other session | T-102 | one Playwright case per type | KR3.1 |
| T-109 | M1 | consent switch for money-action counting on privacy/settings page | A | P0 | 3 | ⬜ | T-102 | toggle persists; test | KR3.1,D-101 |
| T-110 | M1 | seeded SQL fixture test for `scripts/wama.sql` | A | P1 | 3 | ✅ tests/test_usage_sql.py | T-106 | 3 expected numbers | KR3.2 |
| T-111 | M1 | CI job for `mobile/` (test, typecheck, lint) | A | P1 | 3 | 🟦 built by 2nd session, unverified | T-107 | green run | M1 |
| T-112 | M1 | fix every test the full pytest run fails (split per file) | A | P0 | 8 | ⬜ | T-107 | `python3 -m pytest tests -q` exit 0 | M1 |
| T-113 | M1 | flaky `tests/test_arya_lazy.py` retry: 20 repeat runs | A | P2 | 2 | ⬜ | — | 20/20 pass | M1 |
| T-114 | M1 | one-command local gate `scripts/verify.sh` (check, node, pytest) | A | P1 | 2 | ✅ written, not run | — | exit code reflects failures | M1 |
| T-115 | M1 | chaos test: Supabase blocked, calculators still compute | A | P1 | 4 | ⬜ | — | Playwright pass | R-010 |
| T-116 | M1 | chaos test: chat 429/502 shows a message, no crash | A | P1 | 3 | ✅ tests/test_chat_failures.py | — | Playwright pass | D-104 |
| T-117 | M1 | `scripts/probe_rls.py` unit test with stubbed HTTP | A | P2 | 2 | ✅ | T-006 | leak → exit 1 | KR1.2 |
| T-212 | M2 | escape audit: imported statement text rendered via innerHTML | A | P0 | 6 | ✅ test passes | — | payload fixture inert | R-008 |
| T-213 | M2 | escape audit: goal, budget, subscription names | A | P0 | 6 | 🟦 goals+subscriptions pass; budget names untested | — | payload fixture inert | R-008 |
| T-214 | M2 | escape audit: chat replies and news titles | A | P1 | 6 | ✅ 2 holes fixed, tests pass | — | payload fixture inert | R-008 |
| T-215 | M2 | drop unused public relays from CSP `connect-src` | A | P1 | 3 | 🟥 no unused relay: all 3 still called | — | `tests/test_csp.py` | R-008 |
| T-216 | M2 | `pg_dump` restore doc + checksum in `scripts/` | A | P2 | 2 | ⬜ | T-211 | dry run documented | R-002 |
| T-217 | M2 | delete-account test: every user table has a delete path (incl. usage_weekly) | A | P0 | 3 | ✅ | T-103 | test over `supabase/*.sql` | KR1.2 |
| T-218 | M2 | RLS static test: every `CREATE TABLE` enables RLS with a policy | A | P0 | 3 | ✅ | — | test over `supabase/*.sql` | KR1.2,TH-03 |
| T-219 | M2 | load test `api/chat.js` with stubbed upstream, 10 req/s 60 s | A | P2 | 4 | ✅ p95 2.4 ms, our handler only (scripts/load_chat.mjs) | T-202 | p95 recorded | M2 |
| T-220 | M2 | JS budget re-check after actions + consent | A | P1 | 2 | ⬜ | T-108 | `tests/test_perf_budget.py` | M2 |
| T-221 | M2 | a11y run on privacy, settings, onboarding paths | A | P1 | 4 | ⬜ | T-109 | contrast ≤29 nodes | M2 |
| T-222 | M2 | empty/error/offline states on 5 core pages: list gaps | A | P1 | 4 | ⬜ | — | gap table with screenshots | R-005 |
| T-223 | M2 | fix gaps from 222 | A | P1 | 8 | ⬜ | T-222 | Playwright pass | R-005 |
| T-224 | M2 | tax constants: single source check across pages | A | P1 | 4 | ⬜ | — | `tests/tax-consistency.test.js` extended | R-006 |
| T-225 | M2 | release copy: state that voice/RAG need a local computer | A | P1 | 3 | 🟦 money-ai, document-ai notice added, not viewed; voice page open | — | visible on voice and AI pages | D-102 |
| T-226 | M2 | remove `.db-shm/.db-wal` from git index | A | P2 | 1 | ⬜ | T-007 | `git ls-files '*.db*'` empty | R-009 |
| T-227 | M2 | sync `docs/quality/SHIP_READINESS.md` with tracker IDs | A | P2 | 2 | ⬜ | — | every P0/P1 has a T-id | M2 |
| T-228 | M2 | README: setup and verify commands current | A | P2 | 2 | 🟦 commands added, not run | T-114 | commands run as written | R-004 |
| T-229 | M2 | APK: confirm no dev hosts or keys in release bundle | A | P1 | 4 | ✅ 1.1.0 (Oct 19 build): no keys; one stock localhost:8081 string; redo on release APK | — | grep of bundle clean | D-102 |
| T-230 | M2 | service worker: old cache cleared after deploy | A | P1 | 4 | ✅ tests/sw-cache.test.js | — | `tests/test_pwa_sw.py` case | M4 |
| T-308 | M3 | 375 px sweep of 5 core flows before device test | A | P0 | 4 | ⬜ | T-108 | `tests/mobile_check.py` subset pass | KR2.2 |
| T-309 | M3 | 320 px + 200% text on same flows | A | P1 | 4 | ⬜ | T-308 | no sideways scroll | KR2.2 |
| T-310 | M3 | Safari/WebKit run of core Playwright flows | A | P0 | 4 | ⬜ | T-108 | pass on webkit | A-107 |
| T-311 | M3 | slow-4G LCP measurement, 5 pages | A | P1 | 4 | ⬜ | — | p50/p95 in blueprint §7 | M3 |
| T-312 | M3 | Hindi missing-string report for core flows | A | P2 | 3 | ⬜ | — | 0 untranslated or listed | R-003 |
| T-313 | M3 | beta guide: 1 page, install + 5 things to try | A | P1 | 2 | ✅ docs/ops/BETA_GUIDE.md | — | file in `docs/ops/` | KR2.3 |
| T-314 | M3 | beta feedback template + triage labels | A | P2 | 2 | ✅ 2nd session | — | file in `docs/ops/` | M3 |
| T-315 | M3 | consent opt-in rate query | A | P1 | 2 | ✅ scripts/funnel.sql | T-106 | number from fixture | A-103 |
| T-404 | M4 | changelog for release from git log | A | P2 | 2 | ✅ 2nd session | — | `CHANGELOG.md` section | M4 |
| T-405 | M4 | go/no-go script: probes + tests, one exit code | A | P0 | 3 | ✅ written, not run | T-114, T-004, T-006 | exit 0 = go | K-2 |
| T-406 | M4 | post-deploy smoke of production | A | P0 | 2 | ✅ scripts/smoke_prod.sh; live lacks finos-actions.js (not deployed) | T-405 | all core pages 200 | M4 |
| T-407 | M4 | APK checksum check against `html/download.html` | A | P2 | 2 | ✅ scripts/check_apk.sh: 1.4.1 matches | T-402 | match | D-102 |
| T-502 | M5 | weekly WAMA report script (markdown) | A | P1 | 3 | ✅ scripts/wama_report.py | T-106 | report from fixture | KR3.3 |
| T-503 | M5 | activation funnel query | A | P2 | 3 | ✅ scripts/funnel.sql | T-106 | fixture numbers | K-5 |
| T-504 | M5 | share-card count per activated user | A | P2 | 3 | 🟥 needs owner: a share count is a new tracked type | T-108 | count recorded | goals upside |
| T-505 | M5 | remove CSP `unsafe-inline`, phase 1: inventory | A | P2 | 4 | ✅ docs/security/CSP_INLINE.md | — | list by file | R-008 |
| T-506 | M5 | split `js/i18n/hi.js` if budget fails | A | P2 | 6 | ⬜ | T-220 | budget test | M5 |
| T-507 | M5 | dependency upgrade pass | A | P2 | 4 | ⬜ | T-204 | suites pass | M5 |
| T-231 | M2 | escape audit: chat panel roadmap, mindmap, timeline, calendar tabs | A | P0 | 6 | ✅ roadmap/mindmap/calendar already escape; other tabs fixed | — | test or written result | R-008 |
| T-232 | M2 | chat panel: `ask()` drops the question while a reply is running | A | P1 | 3 | ✅ test passes | — | test or written result | R-008 |
| T-233 | M2 | payload test: budget category names | A | P0 | 2 | ✅ read: categories are a fixed list | — | test or written result | R-008 |
| T-234 | M2 | payload test: FD, SIP and insurance names on the calendar | A | P1 | 3 | ✅ test passes | — | test or written result | R-008 |
| T-235 | M2 | payload test: reminders panel | A | P1 | 2 | ✅ read: toast escapes | — | test or written result | R-008 |
| T-236 | M2 | payload test: crypto, gold, real-estate tracker names | A | P1 | 4 | ✅ gold test; property inserts no names | — | test or written result | R-008 |
| T-237 | M2 | payload test: restored backup file and vault import | A | P0 | 4 | ⬜ | — | test or written result | R-008 |
| T-238 | M2 | escape audit: `chatbot/qft-engine.js` output | A | P1 | 3 | ✅ read: DOMPurify/escaped | — | test or written result | R-008 |
| T-239 | M2 | escape audit: voice page replies and transcripts | A | P1 | 3 | ✅ read: escaped | — | test or written result | R-008 |
| T-240 | M2 | escape audit: News1 app | A | P2 | 3 | 🟦 downloaded News1 sources clean; 15 cloud-only unread | — | test or written result | R-008 |
| T-241 | M2 | escape audit: TradeJournal | A | P1 | 4 | ✅ read: dynamic.js has no file text in HTML | — | test or written result | R-008 |
| T-242 | M2 | escape audit: Porfolio Analyser v9 and v10 | A | P1 | 6 | 🟦 spreadsheet upload path fixed; other sources unchecked | — | test or written result | R-008 |
| T-243 | M2 | replace `api.allorigins.win` in `html/trading-brain.html` | A | P2 | 4 | ⬜ | — | test or written result | R-008 |
| T-244 | M2 | replace public relays in Porfolio Analyser and TradeJournal | A | P2 | 6 | ⬜ | — | test or written result | R-008 |
| T-245 | M2 | one home for the Supabase anon key (KEY_AUDIT follow-up) | A | P2 | 4 | ⬜ | — | test or written result | R-008 |
| T-246 | M2 | probe list: add `/scripts/`, `/tests/`, `/package.json` | A | P1 | 1 | ✅ 12-25 | — | test or written result | R-008 |
| T-247 | M1 | rerun `tests/test_chat_failures.py` on an idle machine | A | P0 | 0.5 | ✅ 12-25 | — | test or written result | R-008 |
| T-248 | M1 | run `tests/test_arya_*.py` after the chat panel edits | A | P0 | 1 | ✅ 12-25 pass | — | test or written result | R-008 |
| T-249 | M1 | run `tests/perf_budget.py` after the chat panel edits | A | P1 | 0.5 | ✅ run: 2 calculator pages 2 KB over (finos-a11y.js) | — | test or written result | R-008 |
| T-250 | M4 | bump service-worker cache version so the panel fix reaches users | A | P0 | 0.5 | ✅ not needed: JS refreshes on next load | — | test or written result | R-008 |
| T-251 | M1 | full `scripts/verify.sh` on a downloaded tree with 20 GB free | A | P0 | 2 | ⬜ | — | test or written result | R-008 |
| T-252 | M1 | browser tests: do not hang when an image is cloud-only | A | P2 | 2 | ✅ tests/test_static_server.py | — | test or written result | R-008 |
| T-253 | M2 | list cloud-only files and confirm each is in git | A | P1 | 1 | ⬜ | — | test or written result | R-008 |
| T-254 | M2 | stuck `git` processes: find the cause and document the fix | A | P2 | 2 | ⬜ | — | test or written result | R-008 |
| T-255 | M2 | escape names on financial hub, CA advisor, brief header | A | P2 | 1 | 🟦 patched; no browser test | — | payload inert | R-008 |
| T-256 | M5 | chat panel: `buildGoalCards()` is never called; delete or wire it | A | P2 | 1 | ⬜ | — | decision recorded | M5 |
| T-257 | M1 | full pytest: calculator tests time out under heavy load; raise timeout or run alone | A | P1 | 2 | ⬜ | — | 0 load-only failures | M1 |
| T-258 | M1 | gate fails fast with a clear message on Node older than 22.18 | A | P2 | 0.5 | ✅ scripts/verify.sh; old-Node path not exercised | — | message shown | R-004 |
| T-600 | M1 | injection: crypto tracker price fields escaped | A | P0 | 0.5 | ✅ swept, 217 pages | — | sweep clean on page | R-004 |
| T-601 | M1 | injection: gold tracker type/units/series escaped | A | P0 | 0.5 | ✅ swept, 217 pages | — | sweep clean on page | R-004 |
| T-602 | M1 | injection: full page sweep finishes with zero hits and zero load errors | A | P0 | 2 | ✅ 217/217, no hits | — | sweep.tsv shows all pages done | R-004 |
| T-603 | M1 | injection: sweep opens every chat panel tab and records which opened | A | P0 | 1 | ⬜ | — | tab count asserted | R-004 |
| T-604 | M1 | injection: sweep clicks in-page tabs and accordions, not only role=tab | A | P1 | 2 | ✅ tabs, summaries, collapsed buttons clicked | — | hidden panels rendered | R-004 |
| T-605 | M1 | injection: sweep numeric-field shapes (amount/units as markup string) | A | P0 | 1 | ✅ 217 pages clean | — | zero hits | R-004 |
| T-606 | M1 | injection: sweep nested shapes (holdings[].lots[], goals[].history[]) | A | P1 | 1 | ✅ 217 pages clean | — | zero hits | R-004 |
| T-607 | M1 | injection: sweep object keys that become labels (category maps) | A | P0 | 1 | ✅ 217 pages clean after panel fix | — | zero hits | R-004 |
| T-608 | M1 | injection: sweep attribute breakout (quote + onmouseover, dispatched) | A | P0 | 2 | 🟨 payload added, detection proven; all-page run pending | — | zero hits | R-004 |
| T-609 | M1 | injection: hostile CSV statement import end to end | A | P0 | 1 | ⬜ | — | no script runs, test added | R-004 |
| T-610 | M1 | injection: hostile AA JSON import end to end | A | P0 | 1 | ⬜ | — | no script runs, test added | R-004 |
| T-611 | M1 | injection: hostile backup file restore end to end | A | P0 | 1 | ✅ restore only writes storage; brain import allow-listed | — | no script runs, test added | R-004 |
| T-612 | M1 | injection: hostile Supabase sync payload rendered | A | P1 | 1 | ⬜ | — | stubbed sync test | R-004 |
| T-613 | M1 | injection: URL query/hash values on every reader | A | P1 | 1 | ⬜ | — | test per reader | R-004 |
| T-614 | M1 | injection: postMessage listeners check origin | A | P1 | 1 | ⬜ | — | owned by other session (audit) | R-004 |
| T-615 | M1 | injection: market API responses rendered by dashboards | A | P1 | 2 | ✅ market pages neutralise server text; checked in browser | — | stubbed hostile response | R-004 |
| T-616 | M1 | injection: LLM reply markdown cannot emit links with javascript: | A | P0 | 1 | ✅ richText escapes first, creates no links | — | test added | R-004 |
| T-617 | M1 | injection: CSV export neutralises formula prefixes (= + - @) | A | P1 | 1 | ✅ toCSV guard + test existed | — | test added | R-004 |
| T-618 | M1 | injection: share-card and print views use escaped values | A | P2 | 1 | ⬜ | — | test added | R-004 |
| T-619 | M1 | injection: one shared escape helper replaces per-module copies | A | P2 | 4 | ⬜ | — | single definition, tests pass | R-004 |
| T-620 | M1 | injection: static guard failing on new unescaped ${x.name} in innerHTML | A | P1 | 3 | ⬜ | — | guard test in gate | R-004 |
| T-621 | M1 | injection: CSP script-src without unsafe-inline, step 1 (externalise worst pages) | A | P2 | 8 | ⬜ | — | see docs/security/CSP_INLINE.md | R-004 |
| T-622 | M1 | injection: portfolio analyser localStorage restore sanitised | A | P0 | 1 | ✅ holdings and watchlists stripped | — | test added | R-004 |
| T-623 | M1 | injection: arya-ai.js name escaped instead of stripped | A | P3 | 0.5 | ✅ escaped as text | — | consistent helper | R-004 |
| T-624 | M1 | test: sweep added to scripts/verify.sh as opt-in step | A | P2 | 0.5 | ✅ SWEEP=1 bash scripts/verify.sh | — | documented | R-004 |
| T-625 | M1 | test: rerun injection, chat failure and arya browser tests on installed Chromium | A | P0 | 1 | ✅ injection 9/9, chat 3, arya pass (tools 10/10 alone) | — | all pass | R-004 |
| T-626 | M1 | test: rerun test_a11y.py (15 setup errors) | A | P1 | 1 | 🟨 running | — | all pass | R-004 |
| T-627 | M1 | test: full pytest once on a quiet machine; triage the 8 unexamined failures | A | P0 | 2 | ⬜ | — | zero unexplained | R-004 |
| T-628 | M1 | ui: check local-only banner on money-ai and document-ai in browser | A | P2 | 0.5 | ⬜ | — | screenshot | R-004 |
| T-629 | M1 | perf: sip.html and emi.html have no budget headroom; trim 5 KB | A | P2 | 1 | ⬜ | — | <=265 KB | R-004 |

## Blockers
| What | Blocks | Who |
|---|---|---|
| Beta: voice page and secrets share a folder (A3-003, R-015); page weight over budget (A3-018, R-013) | T-306 | A |
| Repo public by owner choice (12-29); old voice key in history, no longer used by `voiceagent/` | TH-01 | — |
| `profiles` anon-read leak (13 rows, last seen 12-23): unverifiable, project host is NXDOMAIN 12-29 [F] | KR1.2,R-002 | You |
| **iCloud still holds 3 files offloaded (incl. `js/tracker.js`) though 35 GiB was free on 12-28; test runs can hang** | `scripts/verify.sh`, git | You |
| SQL not run | sign-in, measurement, beta | You |
| Operator details | T-206, beta | You |

## Decisions
| ID | Decision | By | Date |
|---|---|---|---|
| D-109 | M0 exit 01-06 | owner | 2026-12-28 |
| — | scope = whole release; target 2027-02-17; 10 h/week; North Star = WAMA | owner | 2026-12-23 |
| D-105 | redesign continues during the freeze | owner | 2026-12-23 |
| D-101..104 | proposed in `blueprint.md` §14; stand unless owner objects | planner | 2026-12-23 |

## Risk log (open: `blueprint.md` Risks)
20: R-001 · 16: R-003, R-007 · 15: R-002.

## Verification 2026-12-23
| Check | Result |
|---|---|
| Every KR has a task | KR1.3←201/403; KR2.x←101/301/306; KR3.x←102-106/207/501 ✔ |
| Effort sums vs `plan.md` | founder by M 5.5/12.5/12/14/5; total P50 49 h ✔ |
| Red team 1: plan assumes Supabase alive | DNS resolves today [F]; REST not tested → T-006 |
| 2: WAMA sees signed-in opt-ins only | floor, stated in goals; revisit D-101 |
| 3: exposure fix ≠ secret recovery | rotate (T-003), history (T-008) |
| 4: M3 was 24 h in 2 weeks (>10 h/week) | fixed: T-303/304 moved to M1 |
| 5: docs under `docs/` were publishable | T-001 |
| Not verified | RLS, devices, full test suites, post-change site on a preview (live exposure now verified) |

## Changelog
- 2026-12-29: T-003 done: new voice key and cert. Old copies remain in other worktrees.
- 2026-12-29: CORRECTION: "16 paths downloadable" was false (probe used a byte range; host answers 206 even for missing paths). Fixed probe: live site OK, all 404. Tree committed and pushed 00:13. Repo public: old=current voice key in history; `planning/` public. Supabase host NXDOMAIN.
- 2026-12-29: JS suite per A4 (LOG-A4 task 38): 809/810 pass, the one offload timeout passed on rerun; replaces the 5 unverified of 12-28. Not rerun by A5.
- 2026-12-28 (check): `agents/STOP` present (stops A6–A9 only; A1–A5 continue); disk 4.4 GiB free, `js/tracker.js` still offloaded, 5 JS tests unverified.
- 2026-12-28: JS run 794 pass, 6 fail (not verified as code faults): iCloud offloads sources on a 99% full disk; `js/tracker.js` will not download, rerun unfinished. F-102..150 published. Owner declined freeing disk for now.
- 2026-12-28: owner moved M0 exit to 01-06 (D-109); live exposure stays open until T-003/T-005.
- 2026-12-28: verify gate: 146 IDs unique, deps resolve, no task >8 h, KR3.4 traced (T-501), progress corrected to 62/146. Live probe: 16 paths still downloadable. [R] M0 exit is 12-30 (2 days): T-003, T-005 need the owner.
- 2026-12-27 (update): FEATURES-101 progress per LOG-A4: 35 built, 20 already met or skipped, of 101; reviewed F-001..003, F-011/012, F-021/050/092 (escaping ok). Uncommitted.
- 2026-12-27: live probe: 16 paths still downloadable; M0 ends 12-30 and T-003 is owner-only → slip risk [R]. Injection hardening: storage sweep over all 217 pages (`tests/injection_sweep.py`), holes fixed in chat panel, crypto, gold, market, portfolio pages; second payload set running; tasks T-600..629.
- 2026-12-24 (build 2): +24 tasks (T-231..254). Found and patched two HTML-injection holes in the chat panel; added funnel and weekly report scripts, injection tests, exposure note, beta guide. Live probe: 8 files still exposed. By-milestone progress table above is not recounted.
- 2026-12-23: created goals/blueprint/plan/tracker in `planning/`; added `/planning/` to `.vercelignore` (uncommitted, not deployed).

- 2026-12-23: `.vercelignore` rewritten as allowlist (T-001); voice key, cert, DB, pid files untracked (T-002); `scripts/probe_exposure.sh` added. Full publish-set recheck not finished.
- 2026-12-23 (update): live probe exit 1 → exposure confirmed; no commit since f20f7c0 (2026-11-22); T-004 done; status columns for T-001/002/004 corrected; R-001 16→20; R-011 added.
- 2026-12-23: owner keeps the `wt-design` redesign going (D-105); assumed: no merge before 2027-02-18.
- 2026-12-23 (recheck): no change: no new commit, key unrotated, 8 paths still exposed.
- 2026-12-23 (build): +51 tasks (88); built RLS probe, money-action module, usage table SQL, WAMA query; second session implements `planning/backlog.md` (code), this one owns the four planning files.
- 2026-12-24: first full gate run failed on iCloud read timeouts (no code verdict); 2nd session reports T-105/107/111/201/202/203/210/211 built, uncommitted.

## Next 5
1. restart the voice service (You) · 2. restore or replace the Supabase project, then run `profiles_rls.sql` (You) · 3. finish payload sweep, fix hits (A, T-602) · 4. browser tests on installed Chromium (A, T-627/628) · 5. full gate once when other sessions are idle (A, T-629)
