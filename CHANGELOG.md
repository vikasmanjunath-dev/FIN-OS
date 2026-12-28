# Changelog

Back-filled on 2026-12-23 from git history; only the listed releases and dates come from commit subjects.

## Unreleased, 2026-12-27 (new work, uncommitted)
- Escape the remaining stored values in the arya panel
- Close launcher, origin, upload, link and phone bugs found during the layout audit
- Hindi money-score card text and infinite results on huge inputs
- Escape stored values, survive blocked storage and missing cdns, correct loan month count
- Carry unused category budget into next month (opt-in)
- Split one expense across budget categories
- Remember which category a merchant belongs to
- Undo the last ten budget changes
- Show a safe daily spend per budget category
- Say whether each goal is on track
- Show what delaying a goal costs
- Show what moved the money score
- Preview budgets from average income
- Show what to set aside each month for big bills
- Share a calculator with its numbers
- Compare saved sets of numbers on calculators
- Clean printout for calculators
- Export the year-by-year sip and loan schedule
- Show lakh and crore words under money inputs
- Show a range of sip outcomes
- Show sip results in today’s money
- Show the deduction at which the old regime catches up
- Show advance tax amounts and dates
- Warn before a deposit matures and export it to a calendar
- Date the gold price and flag it when old
- Record missed sip instalments
- Flag subscription price rises
- Warn about concentrated holdings
- Keep pages working when storage is full or a chart library is blocked
- Log dividends with yearly totals
- Export a financial-year trading summary
- Deposit ladder bars, ppf timing note, editable epf rate
- Load pages when the browser blocks storage
- Stop and copy arya replies
- Hide amounts on screen
- Backup reminder and consent history
- List saved tools on the offline page
- security: escape the remaining stored values in the Arya panel
- fix: close launcher, origin, upload, link and phone bugs found during the layout audit
- fix: Hindi money-score card text and infinite results on huge inputs
- fix: time limits on requests, no polling in hidden tabs, local backup date
- fix: pwa language race and damaged chat history
- fix: cap trading coach history
- fix: home loan page no longer freezes on huge tenure

## Unreleased, 2026-12-27
- Documentation tools: the index generator runs from any folder, reports unreadable files and hides passwords in URL defaults (`tools/gen_indexes.py`).
- Licence register: `edge-tts` (LGPL-3.0) added.

## Unreleased (uncommitted, 2026-12-24)
- Fixed: the chat panel showed typed messages, saved agent runs, memories and agent output as HTML; now as text.
- Weekly report and funnel queries (`scripts/wama_report.py`, `scripts/funnel.sql`).
- Money-action counts on web and phone, uploaded only with consent (`supabase/usage_weekly.sql`).
- Voice agent takes the user id from a verified token; `api/chat.js` requires a signed-in token.
- Encrypted database dump script, live-site probe workflow, CI jobs for the full Python suite, the phone app and advisories.
- Unsupported "most complete" and blanket privacy claims removed or narrowed.
- Security fixes (2026-12-25): the voice widget, Zerodha connect and alert links now act only on their own windows and this
  site; signing out drops the cached name and e-mail; `News1/` sources are no longer deployed; workflows get a read-only token.
- Calculators still compute when the chart library cannot load.
- Dates use the person's own day (in India, early-morning entries were dated the day before); month-end FD maturity dates
  and calendar-export semicolons fixed.
- Local services: the document parser no longer listens on the whole network with Flask's debugger on; wildcard CORS removed
  from four services; uploads capped. Login forms post, so a failed script cannot put a password in the address.
- Counting fixes: Document AI imports and goal funding plans count; damaged stored data and a clock set back are handled;
  deleting the phone's cloud copy removes the counts; week-4 retention waits for the week to end.

## 2026-12-25
- Documentation suite added under `docs/` (index, state, decisions, security, quality, route, table and settings indexes) and `tools/docs_check.py`.

## Unreleased (uncommitted, 2026-11-22)
- Bulk fundamentals route used by the phone screeners; quote `price_time`; MF search returns 503 when the list is not loaded.
- Tax pages prefer the exact income over the profile bucket midpoint.
- Profile page: optional age, "Prefer not to say" income.
- See `docs/ops/OPEN-ITEMS.md`.

## 2026-11-22
- Default chat model is `google/gemini-2.5-flash-lite`.

## app 1.4.2, 2026-11-20
- Docs and backends restructured, landing page rebuilt, Hindi gaps filled.

## app 1.4.1, 2026-11-10
- Recorded reel voice, learning loop, phone design system v2.
- Router 0.5.1 became the default (2026-11-09).
