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
