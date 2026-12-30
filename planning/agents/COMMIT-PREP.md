# Commit preparation (A9). Nothing here is committed.
Snapshot: 428 modified, 138 new, 0 deleted; 70 could not be read (cloud-only) and are NOT listed.

## Checks
- Secret screen of new files and changed lines: no hits. No env file, key or `node_modules` is tracked.
- Over 500 KB: the two `mobile/design/archive/*.tar.gz` (8 MB). Add `mobile/design/archive/*.tar.gz` to `.gitignore` or drop them before committing. The two Portfolio Analyser pages were already tracked.
- Web node tests (2026-12-28): 656 pass, 1 fail (`tests/local-date.test.js`, was `js/finos-store.js` taking today from UTC). That test took 29 minutes here (cloud-only files).
- SML node tests: 146 pass. Mobile: 1673 pass, 0 fail (the 8 earlier parity failures are fixed).
- Do not commit G4 until that failure is fixed. `News1/dist/` is build output: add it to `.gitignore`, do not commit it.

## Order
G5, G2, G3, G4, G1, G6. G1 comes after G4 because its checks read the website.

## G5 tooling and CI (8 files)
Message: `ci: tooling and deploy settings`
Rollback: revert alone.
Folders: scripts 4, tools 3, . 1

## G2 services and API (25 files)
Message: `services: pending API and backend changes`
Rollback: revert alone; web pages keep working against the old API.
Folders: services/arya-ai 5, services/market-intelligence 4, services/rag-engine 3, services/alerts 2, services/document-ai 2, services/gateway 2, services/stock-engine/backend 2, voiceagent 2, api 1, services/stock-engine/backend/app 1, supabase 1

## G3 SML (0 files)
Message: `sml: pending categoriser and router work`
Rollback: revert alone; browser falls back to the previous js/sml files.
Folders: 

## G4 web (restyle and features) (320 files)
Message: `web: navy and lime restyle and the new web features`
Rollback: revert the whole group; restyle and features edit the same pages and cannot be split safely.
Folders: html 127, js 83, tests 53, TradeJournal 6, design/concepts 6, . 5, calculators/core-thinking 5, calculators/investment & wealth 5, css 4, calculators/banking & fixed income 3, calculators/financial health 3, calculators/loans, debt & emi 3

## G1 mobile app (156 files)
Message: `mobile: navy and lime restyle and parity ports`
Rollback: git checkout the listed mobile/ paths; no web code depends on them.
Folders: mobile/lib 28, mobile/content/learn 25, mobile/components 15, mobile/app/tracker 10, mobile/__tests__ 9, mobile/app/tools 9, mobile/app 7, mobile/components/reels 7, mobile/app/(tabs) 6, mobile/app/learn 6, mobile/assets 5, mobile/components/ui 4

## G6 docs and planning (57 files)
Message: `docs: planning, logs and notes`
Rollback: revert alone.
Folders: planning/agents 16, . 6, docs/architecture 6, planning 6, docs 5, docs/reports 5, docs/quality 3, docs/rag 3, docs/ops 2, docs/security 2, chatbot 1, docs/mobile 1

## Agent log messages to use as commit body lines
- (A1) planning: add 50 product ideas with gap checks
- (A1) docs: add a code map by product area
- (A1) docs: mark RAG files that do not exist
- (A1) planning: record idea duplicate review
- (A2) commit message)
- (A2) a11y: keep a visible focus ring on every page
- (A2) fix(ui): show a failure message when market data or the chart library never loads
- (A2) feat: warn when a change cannot be saved
- (A2) no change
- (A2) feat: not-found page offers search and recent pages
- (A2) feat: ask before logging a duplicate expense
- (A2) for A3
- (A2) feat: pin favourite calculators
- (A2) feat: record nominee and paperwork location
- (A2) perf: lazy-load save warning
- (A2) feat: type amounts in lakh and crore
- (A2) feat: flag stale policy entries
- (A2) feat: fund fee cost calculator
- (A2) feat: preview a backup before restoring
- (A2) owner decision
- (A2) feat: list keyboard shortcuts with ?
- (A2) feat: search reels by words
- (A2) none
- (A2) feat: keep your last calculator runs
- (A2) feat: show what moved net worth; fix sign on falls
- (A2) feat: notice changes made in another tab
- (A2) feat: use my saved numbers in calculators
- (A2) fix: plain offline messages for Arya
- (A2) feat: track money lent and borrowed
- (A2) perf: defer home/settings extras
- (A2) feat: show the working on EMI and SIP
- (A2) feat: count deposits as emergency money
- (A2) perf: load phone tabs only on phones
- (A2) feat: add-expense app shortcut
- (A2) perf: defer the budget card
- (A2) feat: keep flagged replies for review
- (A2) feat: remember a masked sign-in email
- (A2) feat: export the chat as text
- (A2) feat: show figures sent with a question
- (A2) feat: retry missed reel questions
- (A2) feat: show the next 30 days of known money
- (A2) fix: say sign-out is for all devices and confirm
- (A2) none
- (A2) feat: set deposits aside for a goal
- (A2) feat: save a retirement plan
- (A2) feat: mark a Money Score move done
- (A2) copy: label Hindi as beta
- (A2) fix: one income band table
- (A2) none
- (A2) fix: newer pages open offline
- (A2) feat: link lent and next-30 from Tools
- (A2) feat: Hindi for lent and next-30 lines
- (A2) none needed
- (A2) feat: Hindi for new features
- (A2) none
- (A2) none
- (A2) none
- (A2) -
- (A2) perf: load calc history only when needed
- (A2) docs: mark backlog rows
- (A2) none
- (A2) feat: show EMIs in the next 30 days
- (A2) feat: copy a lending reminder
- (A2) feat: undo a done move
- (A2) feat: save the next 30 days to a calendar
- (A2) feat: compare saved retirement plans
- (A2) feat: remind about lending due dates
- (A2) feat: show tagged deposits on goals
- (A2) fix: apply saved theme on the two new pages
- (A2) none
- (A4) fix: escape stored values, survive blocked storage and missing CDNs, correct loan month count
- (A4) feat: carry unused category budget into next month (opt-in)
- (A4) feat: split one expense across budget categories
- (A4) feat: remember which category a merchant belongs to
- (A4) feat: undo the last ten budget changes
- (A4) feat: show a safe daily spend per budget category
- (A4) feat: say whether each goal is on track
- (A4) feat: show what delaying a goal costs
- (A4) feat: show what moved the Money Score
- (A4) feat: preview budgets from average income
- (A4) feat: show what to set aside each month for big bills
- (A4) feat: share a calculator with its numbers
- (A4) feat: compare saved sets of numbers on calculators
- (A4) feat: clean printout for calculators
- (A4) feat: export the year-by-year SIP and loan schedule
- (A4) feat: show lakh and crore words under money inputs
- (A4) feat: show a range of SIP outcomes
- (A4) feat: show SIP results in today’s money
- (A4) feat: show the deduction at which the old regime catches up
- (A4) feat: show advance tax amounts and dates
- (A4) feat: warn before a deposit matures and export it to a calendar
- (A4) feat: date the gold price and flag it when old
- (A4) feat: record missed SIP instalments
- (A4) feat: flag subscription price rises
- (A4) feat: warn about concentrated holdings
- (A4) fix: keep pages working when storage is full or a chart library is blocked
- (A4) feat: log dividends with yearly totals
- (A4) feat: export a financial-year trading summary
- (A4) feat: deposit ladder bars, PPF timing note, editable EPF rate
- (A4) fix: load pages when the browser blocks storage
- (A4) feat: stop and copy Arya replies
- (A4) feat: hide amounts on screen
- (A4) feat: backup reminder and consent history
- (A4) feat: list saved tools on the offline page
- (A4) feat: show today's three actions on the dashboard
- (A4) feat: cap request sizes on all services
- (A4) feat: fence saved data in Arya prompts and label reply sources
- (A4) feat: show and control what Arya can read
- (A4) feat: readable report of saved data
- (A4) feat: show sync age and restore a replaced version
- (A4) feat: optional error notes in the feedback file
- (A4) feat: confirm card to add an expense from Arya
- (A4) test: keep every page within a size limit
- (A4) feat: removable sample profile

## Files named by two or more agent logs
- `tools/docs_check.py`: A4, A1
- `html/lent.html`: A2, A4
- `planning/agents/TASKS.md`: A6, A7
- `tests/test_docs_check.py`: A4, A1
- `tools/gen_indexes.py`: A4, A1

## Worktrees not merged into main
| Worktree | State | Risk |
|---|---|---|
| wt-design | 450 commits ahead, 1024 behind | Not pushed; commits carry the Gmail address GitHub rejects; large conflicts expected with the web restyle |
| wt-labelling | 61 ahead, 1040 behind | Same email problem; SML labelling work, conflicts likely in sml/ |
| wt-layout2 | no commits, 5343 uncommitted paths | apps/ move; merge last, after G1-G6, following its docs/ops/LAYOUT-MERGE.md |
| wt-restructure | no commits, 5276 uncommitted paths | superseded attempt; confirm with the owner before removing |
| wt-port | no commits, 340 uncommitted paths | design port; overlaps G4 |

## Pull request draft
**Web and mobile restyle, new web features, and pending fixes**
Navy and lime restyle on web and app; new budget, goals and tracker features from the agent logs; focus ring and stuck-loading fixes. Test state above. Merging deploys both Vercel projects.

## Release notes draft
- New look on web and app.
- Budget: carry unused amounts forward, split one expense across categories.
- Keyboard focus is visible again; screens that stayed on loading now say what failed.

## Update 2026-12-29
The earlier snapshot was committed and pushed (main = f91bed48). Pending now, not committed (25 files; no secrets; 4 cloud-only unread; 6 held back for assistant mentions):
- M `docs/features/NEW_FEATURES.md`
- M `docs/security/THREAT_MODEL.md`
- M `html/lent.html`
- M `html/next-30-days.html`
- M `js/finos-cash30.js`
- M `js/finos-lending.js`
- M `js/finos-widget.js`
- M `js/i18n/hi.js`
- M `mobile/components/TrackerUI.tsx`
- M `mobile/lib/i18nHi.ts`
- M `planning/agents/BUGS.md`
- M `planning/agents/CLAIMS.md`
- M `planning/agents/LOG-A1.md`
- M `planning/agents/LOG-A2.md`
- M `planning/agents/LOG-A3.md`
- M `planning/agents/LOG-A7.md`
- M `planning/agents/LOG-A8.md`
- D `planning/agents/STOP`
- A `scripts/hindi_missing.py`
- M `sw.js`
- M `tests/lending.test.js`
- M `tests/smoke_pages.py`
- M `tests/test_a2_pages_ui.py`
- M `voiceagent/.gitignore`
- M `voiceagent/run.sh`
Test state: 97 pass, 1 fail (`tests/lending.test.js:39`, `L` not defined, A2's area). Hold the lending files until fixed.
Update: `tests/lending.test.js` now passes 6/6; the lending hold above is lifted.

## Current plan (2026-12-29, main = f91bed48 pushed)
442 files pending, not committed. No secrets; 45 cloud-only unread; 6 held back for assistant mentions. Commit tests with their code; do not commit `planning/agents/STOP`.

### wireframes (252): `docs: update screen wireframes and specs`
- M `wireframes/CHECK_LOG.md`
- M `wireframes/README.md`
- M `wireframes/SITEMAP.md`
- M `wireframes/STATE_MATRIX.md`
- M `wireframes/build.py`
- M `wireframes/html/P-01.html`
- M `wireframes/html/P-02.html`
- M `wireframes/html/P-03.html`
- M `wireframes/html/P-04.html`
- M `wireframes/html/P-05.html`
- M `wireframes/html/P-06.html`
- M `wireframes/html/P-07.html`
- M `wireframes/html/P-08.html`
- M `wireframes/html/P-09.html`
- M `wireframes/html/P-10.html`
- M `wireframes/html/P-100.html`
- M `wireframes/html/P-101.html`
- M `wireframes/html/P-102.html`
- M `wireframes/html/P-103.html`
- M `wireframes/html/P-104.html`
- M `wireframes/html/P-105.html`
- M `wireframes/html/P-106.html`
- M `wireframes/html/P-107.html`
- M `wireframes/html/P-108.html`
- M `wireframes/html/P-109.html`
- M `wireframes/html/P-11.html`
- M `wireframes/html/P-110.html`
- M `wireframes/html/P-111.html`
- M `wireframes/html/P-112.html`
- M `wireframes/html/P-113.html`
- M `wireframes/html/P-114.html`
- M `wireframes/html/P-115.html`
- M `wireframes/html/P-116.html`
- M `wireframes/html/P-117.html`
- M `wireframes/html/P-118.html`
- M `wireframes/html/P-119.html`
- M `wireframes/html/P-12.html`
- M `wireframes/html/P-120.html`
- M `wireframes/html/P-121.html`
- M `wireframes/html/P-122.html`
- M `wireframes/html/P-13.html`
- M `wireframes/html/P-14.html`
- M `wireframes/html/P-15.html`
- M `wireframes/html/P-16.html`
- M `wireframes/html/P-17.html`
- M `wireframes/html/P-18.html`
- M `wireframes/html/P-19.html`
- M `wireframes/html/P-20.html`
- M `wireframes/html/P-21.html`
- M `wireframes/html/P-22.html`
- M `wireframes/html/P-23.html`
- M `wireframes/html/P-24.html`
- M `wireframes/html/P-25.html`
- M `wireframes/html/P-26.html`
- M `wireframes/html/P-27.html`
- M `wireframes/html/P-28.html`
- M `wireframes/html/P-29.html`
- M `wireframes/html/P-30.html`
- M `wireframes/html/P-31.html`
- M `wireframes/html/P-32.html`
- M `wireframes/html/P-33.html`
- M `wireframes/html/P-34.html`
- M `wireframes/html/P-35.html`
- M `wireframes/html/P-36.html`
- M `wireframes/html/P-37.html`
- M `wireframes/html/P-38.html`
- M `wireframes/html/P-39.html`
- M `wireframes/html/P-40.html`
- M `wireframes/html/P-41.html`
- M `wireframes/html/P-42.html`
- M `wireframes/html/P-43.html`
- M `wireframes/html/P-44.html`
- M `wireframes/html/P-45.html`
- M `wireframes/html/P-46.html`
- M `wireframes/html/P-47.html`
- M `wireframes/html/P-48.html`
- M `wireframes/html/P-49.html`
- M `wireframes/html/P-50.html`
- M `wireframes/html/P-51.html`
- M `wireframes/html/P-52.html`
- M `wireframes/html/P-53.html`
- M `wireframes/html/P-54.html`
- M `wireframes/html/P-55.html`
- M `wireframes/html/P-56.html`
- M `wireframes/html/P-57.html`
- M `wireframes/html/P-58.html`
- M `wireframes/html/P-59.html`
- M `wireframes/html/P-60.html`
- M `wireframes/html/P-61.html`
- M `wireframes/html/P-62.html`
- M `wireframes/html/P-63.html`
- M `wireframes/html/P-64.html`
- M `wireframes/html/P-65.html`
- M `wireframes/html/P-66.html`
- M `wireframes/html/P-67.html`
- M `wireframes/html/P-68.html`
- M `wireframes/html/P-69.html`
- M `wireframes/html/P-70.html`
- M `wireframes/html/P-71.html`
- M `wireframes/html/P-72.html`
- M `wireframes/html/P-73.html`
- M `wireframes/html/P-74.html`
- M `wireframes/html/P-75.html`
- M `wireframes/html/P-76.html`
- M `wireframes/html/P-77.html`
- M `wireframes/html/P-78.html`
- M `wireframes/html/P-79.html`
- M `wireframes/html/P-80.html`
- M `wireframes/html/P-81.html`
- M `wireframes/html/P-82.html`
- M `wireframes/html/P-83.html`
- M `wireframes/html/P-84.html`
- M `wireframes/html/P-85.html`
- M `wireframes/html/P-86.html`
- M `wireframes/html/P-87.html`
- M `wireframes/html/P-88.html`
- M `wireframes/html/P-89.html`
- M `wireframes/html/P-90.html`
- M `wireframes/html/P-91.html`
- M `wireframes/html/P-92.html`
- M `wireframes/html/P-93.html`
- M `wireframes/html/P-94.html`
- M `wireframes/html/P-95.html`
- M `wireframes/html/P-96.html`
- M `wireframes/html/P-97.html`
- M `wireframes/html/P-98.html`
- M `wireframes/html/P-99.html`
- A `wireframes/review_add.py`
- A `wireframes/reviewed.json`
- M `wireframes/screens.json`
- M `wireframes/specs/P-01.md`
- M `wireframes/specs/P-02.md`
- M `wireframes/specs/P-03.md`
- M `wireframes/specs/P-04.md`
- M `wireframes/specs/P-05.md`
- M `wireframes/specs/P-06.md`
- M `wireframes/specs/P-07.md`
- M `wireframes/specs/P-08.md`
- M `wireframes/specs/P-09.md`
- M `wireframes/specs/P-10.md`
- M `wireframes/specs/P-100.md`
- M `wireframes/specs/P-101.md`
- M `wireframes/specs/P-102.md`
- M `wireframes/specs/P-103.md`
- M `wireframes/specs/P-104.md`
- M `wireframes/specs/P-105.md`
- M `wireframes/specs/P-106.md`
- M `wireframes/specs/P-107.md`
- M `wireframes/specs/P-108.md`
- M `wireframes/specs/P-109.md`
- M `wireframes/specs/P-11.md`
- M `wireframes/specs/P-110.md`
- M `wireframes/specs/P-111.md`
- M `wireframes/specs/P-112.md`
- M `wireframes/specs/P-113.md`
- M `wireframes/specs/P-114.md`
- M `wireframes/specs/P-115.md`
- M `wireframes/specs/P-116.md`
- M `wireframes/specs/P-117.md`
- M `wireframes/specs/P-118.md`
- M `wireframes/specs/P-119.md`
- M `wireframes/specs/P-12.md`
- M `wireframes/specs/P-120.md`
- M `wireframes/specs/P-121.md`
- M `wireframes/specs/P-122.md`
- M `wireframes/specs/P-13.md`
- M `wireframes/specs/P-14.md`
- M `wireframes/specs/P-15.md`
- M `wireframes/specs/P-16.md`
- M `wireframes/specs/P-17.md`
- M `wireframes/specs/P-18.md`
- M `wireframes/specs/P-19.md`
- M `wireframes/specs/P-20.md`
- M `wireframes/specs/P-21.md`
- M `wireframes/specs/P-22.md`
- M `wireframes/specs/P-23.md`
- M `wireframes/specs/P-24.md`
- M `wireframes/specs/P-25.md`
- M `wireframes/specs/P-26.md`
- M `wireframes/specs/P-27.md`
- M `wireframes/specs/P-28.md`
- M `wireframes/specs/P-29.md`
- M `wireframes/specs/P-30.md`
- M `wireframes/specs/P-31.md`
- M `wireframes/specs/P-32.md`
- M `wireframes/specs/P-33.md`
- M `wireframes/specs/P-34.md`
- M `wireframes/specs/P-35.md`
- M `wireframes/specs/P-36.md`
- M `wireframes/specs/P-37.md`
- M `wireframes/specs/P-38.md`
- M `wireframes/specs/P-39.md`
- M `wireframes/specs/P-40.md`
- M `wireframes/specs/P-41.md`
- M `wireframes/specs/P-42.md`
- M `wireframes/specs/P-43.md`
- M `wireframes/specs/P-44.md`
- M `wireframes/specs/P-45.md`
- M `wireframes/specs/P-46.md`
- M `wireframes/specs/P-47.md`
- M `wireframes/specs/P-48.md`
- M `wireframes/specs/P-49.md`
- M `wireframes/specs/P-50.md`
- M `wireframes/specs/P-51.md`
- M `wireframes/specs/P-52.md`
- M `wireframes/specs/P-53.md`
- M `wireframes/specs/P-54.md`
- M `wireframes/specs/P-55.md`
- M `wireframes/specs/P-56.md`
- M `wireframes/specs/P-57.md`
- M `wireframes/specs/P-58.md`
- M `wireframes/specs/P-59.md`
- M `wireframes/specs/P-60.md`
- M `wireframes/specs/P-61.md`
- M `wireframes/specs/P-62.md`
- M `wireframes/specs/P-63.md`
- M `wireframes/specs/P-64.md`
- M `wireframes/specs/P-65.md`
- M `wireframes/specs/P-66.md`
- M `wireframes/specs/P-67.md`
- M `wireframes/specs/P-68.md`
- M `wireframes/specs/P-69.md`
- M `wireframes/specs/P-70.md`
- M `wireframes/specs/P-71.md`
- M `wireframes/specs/P-72.md`
- M `wireframes/specs/P-73.md`
- M `wireframes/specs/P-74.md`
- M `wireframes/specs/P-75.md`
- M `wireframes/specs/P-76.md`
- M `wireframes/specs/P-77.md`
- M `wireframes/specs/P-78.md`
- M `wireframes/specs/P-79.md`
- M `wireframes/specs/P-80.md`
- M `wireframes/specs/P-81.md`
- M `wireframes/specs/P-82.md`
- M `wireframes/specs/P-83.md`
- M `wireframes/specs/P-84.md`
- M `wireframes/specs/P-85.md`
- M `wireframes/specs/P-86.md`
- M `wireframes/specs/P-87.md`
- M `wireframes/specs/P-88.md`
- M `wireframes/specs/P-89.md`
- M `wireframes/specs/P-90.md`
- M `wireframes/specs/P-91.md`
- M `wireframes/specs/P-92.md`
- M `wireframes/specs/P-93.md`
- M `wireframes/specs/P-94.md`
- M `wireframes/specs/P-95.md`
- M `wireframes/specs/P-96.md`
- M `wireframes/specs/P-97.md`
- M `wireframes/specs/P-98.md`
- M `wireframes/specs/P-99.md`

### web (134): `web: fixes and small features from the agent loop`
- M `TradeJournal/app.js`
- M `TradeJournal/fixes.js`
- M `TradeJournal/upgrades.js`
- M `calculators/banking & fixed income/bond.html`
- M `calculators/banking & fixed income/fd.html`
- M `calculators/banking & fixed income/postoffice.html`
- M `calculators/banking & fixed income/rd.html`
- M `calculators/banking & fixed income/savingsinvestment.html`
- M `calculators/banking & fixed income/scss.html`
- M `calculators/banking & fixed income/ssy.html`
- M `calculators/core-thinking/compounding-visualizer.html`
- M `calculators/core-thinking/financial-age-calculator.html`
- M `calculators/core-thinking/inflation-impact.html`
- M `calculators/core-thinking/money-behavior-analyzer.html`
- M `calculators/core-thinking/opportunity-cost.html`
- M `calculators/core-thinking/purchasing-power-loss.html`
- M `calculators/core-thinking/real-rate-of-return.html`
- M `calculators/core-thinking/risk-vs-reward.html`
- M `calculators/core-thinking/time-value-of-money.html`
- M `calculators/core-thinking/wealth-vs-income-gap.html`
- M `calculators/desi reality check/childedu.html`
- M `calculators/desi reality check/creditaddiction.html`
- M `calculators/desi reality check/emidiease.html`
- M `calculators/desi reality check/govvspvt.html`
- M `calculators/desi reality check/lifestyle.html`
- M `calculators/desi reality check/logkyakahenge.html`
- M `calculators/desi reality check/middleclass.html`
- M `calculators/desi reality check/parental.html`
- M `calculators/desi reality check/shaadicost.html`
- M `calculators/financial health/expenseratio.html`
- M `calculators/financial health/insurancecoverage.html`
- M `calculators/financial health/savings.html`
- M `calculators/investment & wealth/assetalloc.html`
- M `calculators/investment & wealth/dividend.html`
- M `calculators/investment & wealth/etf.html`
- M `calculators/investment & wealth/lupsum.html`
- M `calculators/investment & wealth/mutualfunds.html`
- M `calculators/investment & wealth/portfolio.html`
- M `calculators/investment & wealth/rollingreturns.html`
- M `calculators/investment & wealth/sip-optimizer.html`
- M `calculators/investment & wealth/swp.html`
- M `calculators/investment & wealth/taxadj.html`
- M `calculators/investment & wealth/xirr.html`
- M `calculators/loans, debt & emi/car.html`
- M `calculators/loans, debt & emi/creditcard.html`
- M `calculators/loans, debt & emi/education.html`
- M `calculators/loans, debt & emi/emi.html`
- M `calculators/loans, debt & emi/emiprepay.html`
- M `calculators/loans, debt & emi/interest.html`
- M `calculators/loans, debt & emi/loaneligibility.html`
- M `calculators/loans, debt & emi/loantenure.html`
- M `calculators/loans, debt & emi/personal.html`
- M `calculators/loans, debt & emi/prepayinvest.html`
- M `calculators/retirement & life planning/annuity.html`
- M `calculators/retirement & life planning/healthcare.html`
- M `calculators/retirement & life planning/lifeexpentancy.html`
- M `calculators/retirement & life planning/longevity.html`
- M `calculators/retirement & life planning/pensiongap.html`
- M `calculators/retirement & life planning/postretirement.html`
- M `calculators/tax & salary/80c.html`
- M `calculators/tax & salary/captalgains.html`
- M `calculators/tax & salary/gratuity.html`
- M `calculators/tax & salary/hra.html`
- M `calculators/tax & salary/income.html`
- M `calculators/tax & salary/leave.html`
- M `calculators/tax & salary/offercompare.html`
- M `calculators/tax & salary/oldnew.html`
- M `calculators/tax & salary/professional.html`
- M `calculators/tax & salary/shortlong.html`
- M `calculators/trading & markets/breakeven.html`
- M `calculators/trading & markets/brokerage.html`
- M `calculators/trading & markets/futurespl.html`
- M `calculators/trading & markets/margin.html`
- M `calculators/trading & markets/options.html`
- M `calculators/trading & markets/positionsize.html`
- M `calculators/trading & markets/riskper.html`
- M `calculators/trading & markets/volatility.html`
- M `html/clarity.html`
- M `html/commoditydetail.html`
- M `html/cryptodetail.html`
- M `html/debtdetail.html`
- M `html/decision.html`
- M `html/dna.html`
- M `html/etfdetail.html`
- M `html/financial-being.html`
- M `html/fnodetail.html`
- M `html/forexdetail.html`
- M `html/foundations.html`
- M `html/know-your-finances.html`
- M `html/learn-analysis.html`
- M `html/learn-commodity.html`
- M `html/learn-crypto.html`
- M `html/learn-debt.html`
- M `html/learn-equity.html`
- M `html/learn-etf.html`
- M `html/learn-fno.html`
- M `html/learn-forex.html`
- M `html/learn-fundamental.html`
- M `html/learn-insurance.html`
- M `html/learn-metrics.html`
- M `html/learn-mf.html`
- M `html/learn-money-market.html`
- M `html/learn-technical.html`
- M `html/lent.html`
- M `html/markets.html`
- M `html/mfdetail.html`
- M `html/moneydetail.html`
- M `html/next-30-days.html`
- M `html/stock-platform.html`
- M `html/system-leak.html`
- M `html/tax.html`
- M `html/tools.html`
- M `html/tracker.html`
- M `html/trader-roadmap.html`
- M `js/calc-extras.js`
- M `js/finos-cash30.js`
- M `js/finos-data-report.js`
- M `js/finos-deposit-tools.js`
- M `js/finos-dividends.js`
- M `js/finos-epf-tracker.js`
- M `js/finos-fd-tracker.js`
- M `js/finos-learn-nav.js`
- M `js/finos-lending.js`
- M `js/finos-ppf-tracker.js`
- M `js/finos-sample.js`
- M `js/finos-search-index.js`
- M `js/finos-store.js`
- M `js/finos-sync-status.js`
- M `js/finos-today.js`
- M `js/finos-widget.js`
- M `js/i18n/hi.js`
- M `js/settings.js`
- M `login.html`
- M `sw.js`

### mobile (15): `mobile: follow-up fixes and release notes`
- M `mobile/__tests__/hindiCoverage.test.mts`
- M `mobile/__tests__/trackerSync.test.mts`
- M `mobile/app/tracker/transactions.tsx`
- M `mobile/components/TrackerUI.tsx`
- M `mobile/content/learn/analysis.json`
- M `mobile/content/learn/clarity.json`
- M `mobile/content/learn/decision.json`
- M `mobile/content/learn/fundamental.json`
- M `mobile/content/learn/insurance.json`
- M `mobile/content/learn/manifest.json`
- M `mobile/design/COMMIT_MESSAGE.txt`
- A `mobile/design/MERGE-OVERLAP.md`
- A `mobile/design/RELEASE-NOTES.md`
- M `mobile/lib/i18nHi.ts`
- M `mobile/lib/search.ts`

### services (4): `services: config examples and fixes`
- A `services/document-ai/.env.example`
- A `services/rag-engine/.env.example`
- M `voiceagent/.gitignore`
- M `voiceagent/run.sh`

### tests (16): `test: cover the new fixes`
- A `scripts/hindi_missing.py`
- M `scripts/probe_exposure.sh`
- M `tests/data-report.test.js`
- M `tests/deposit-tools.test.js`
- M `tests/dividends.test.js`
- M `tests/fd-ics-sip-missed.test.js`
- M `tests/lending.test.js`
- M `tests/sample-profile.test.js`
- M `tests/smoke_pages.py`
- M `tests/store.test.js`
- A `tests/sync-keys.test.js`
- M `tests/sync-status.test.js`
- A `tests/test_a2_offline_restore.py`
- M `tests/test_a2_pages_ui.py`
- M `tests/test_calc_extras_browser.py`
- A `tests/test_hindi_missing.py`

### docs (21): `docs: logs, operations notes`
- M `docs/architecture/TABLES.md`
- M `docs/features/NEW_FEATURES.md`
- M `docs/ops/ENV_SWITCHES.md`
- A `docs/ops/KEY_ROTATION.md`
- M `docs/security/THREAT_MODEL.md`
- M `planning/agents/BUGS.md`
- M `planning/agents/CLAIMS.md`
- M `planning/agents/COMMIT-PREP.md`
- M `planning/agents/LOG-A1.md`
- M `planning/agents/LOG-A2.md`
- M `planning/agents/LOG-A3.md`
- M `planning/agents/LOG-A5.md`
- M `planning/agents/LOG-A6.md`
- M `planning/agents/LOG-A7.md`
- M `planning/agents/LOG-A8.md`
- M `planning/agents/LOG-A9.md`
- M `planning/agents/OWNER-DECISIONS.md`
- D `planning/agents/STOP`
- M `planning/blueprint.md`
- M `planning/goals.md`
- M `planning/tracker.md`
Update 2026-12-30: 459 pending; 17 more changed since this list (see LOG-A9). Related node tests: ℹ fail 1 ℹ pass 75 
