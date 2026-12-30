# A2 log (task | result | commit message)
focus ring restored app-wide (css/scoreboard.css) | 5 files removed outlines | a11y: keep a visible focus ring on every page
stuck loading states (trading brain, 2 simulators) | 0 of 125 pages stuck offline | fix(ui): show a failure message when market data or the chart library never loads
IDEA-047 | save failures now show a message with export; node test 3/3, seen in browser | feat: warn when a change cannot be saved
IDEA-050 | already met: no automatic install prompt, only a Settings button | no change
IDEA-048 | 404 has tool search + this-session recent pages; checked at 375px | feat: not-found page offers search and recent pages
IDEA-003 | quick add asks once on same amount+category+day; 'Saved!' no longer shown on failed write; browser checked | feat: ask before logging a duplicate expense
GOAL+PULSE failures pre-exist (same on pre-restyle copy): test_injection_payloads goal_name_in_panel_snapshot, test_money_score_pulse_arya hostile_template_hindi | A2 ran both copies | for A3
IDEA-009 | pin up to 8 calculators, listed first on the page and in search; limit + 375px checked | feat: pin favourite calculators
IDEA-011+013 | policies take nominee and document location; gaps list includes deposits; node 2/2, browser checked | feat: record nominee and paperwork location
IDEA-047 (cont) | warning UI now loads only on failure (saves ~2KB per page) | perf: lazy-load save warning
IDEA-007 | 5,00,000 / 5L / 1.2cr accepted on data-amount fields (policy sum+premium, FD principal), shows parsed value; node 2/2 + browser | feat: type amounts in lakh and crore
IDEA-012 | policies show days since last check, 'Still correct' button, >90-day filter with empty state; node 3/3 + browser | feat: flag stale policy entries
IDEA-018 | new calculator calculators/investment & wealth/fundfees.html (yearly cost + 10y drag), linked and indexed; node 3/3, axe clean at 375px | feat: fund fee cost calculator
IDEA-031 | restore shows per-list counts + newest dates and asks first; cancel writes nothing; node 2/2 + browser | feat: preview a backup before restoring
IDEA-034 | SKIPPED for now: would add a footer to every page. Default proposed: one line in Settings → Data & Privacy built from resources actually loaded | owner decision
IDEA-049 | ? opens shortcut list (dialog); ignored while typing; browser checked | feat: list keyboard shortcuts with ?
IDEA-041 | 'Find a reel' on web Reels searches titles and captions (EN+HI), opens the reel; node 2/2 + browser 375px | feat: search reels by words
IDEA-045 | SKIPPED: web streak already allows one rest day in seven and never announces a miss | none
IDEA-008 | last 5 input sets per calculator (76 pages with calc-explainer), one-tap restore + clear; node 2/2 + browser on SIP | feat: keep your last calculator runs
IDEA-014 | month-on-month change split by asset/loan type under the history chart; also fixed missing minus sign on falls; node 2/2 + golden | feat: show what moved net worth; fix sign on falls
IDEA-046 | a bar says data changed in another tab, Reload/Later, no auto reload; Hindi added; browser checked | feat: notice changes made in another tab
IDEA-006 | 'Use my numbers' button fills monthly income/expense/age from saved profile only when one field matches; never automatic; node 4/4 + browser | feat: use my saved numbers in calculators
IDEA-028 (part) | offline messages no longer tell visitors to start Ollama/agent.py; setup hints only on localhost | fix: plain offline messages for Arya
IDEA-004 | new html/lent.html: record lent/borrowed, open totals, settle/delete; linked from subscriptions + search; node 3/3 + browser 375px | feat: track money lent and borrowed
PERF | home critical back under (370/379) after deferring score+tabs, lazy bar+shortcuts. Still over: dashboard 716/696, budget-forecast 457/440 (mostly finos-budget*.js +18K), net-worth 480/471, calculators 416/413, sip+emi 287/270, home total 1026/1021. Budgets NOT raised. | perf: defer home/settings extras
IDEA-010 | 'Show the working' on EMI and SIP: formula with the person's numbers; node 2/2, browser results match the page | feat: show the working on EMI and SIP
IDEA-015 | FD/RD cards can be counted as emergency money; total shown in months of spending; locked schemes excluded; node 2/2 + browser | feat: count deposits as emergency money
PERF | phone tab script now loads only at phone width on the 75 pages the restyle added it to; desktop/resize/phone checked. Over now: dashboard 702/696, budget 443/440, net-worth 480/471, calculators 416/413, sip 291/270, home total 1026/1021; emi now under | perf: load phone tabs only on phones
IDEA-036 | app-icon shortcut 'Add expense' opens quick add (PWA manifest; no native module), browser checked | feat: add-expense app shortcut
T1+T2 | dashboard 684/696, budget-forecast 412/440: budget card script loads after ready; checked it still renders | perf: defer the budget card
IDEA-027 | thumbs-down also saves the reply, redacted, to the on-device feedback log (view/export/delete on Feedback page); node 2/2 | feat: keep flagged replies for review
IDEA-035 | opt-in (unticked) masked 'last signed in as' on login with Forget; node 2/2 + browser | feat: remember a masked sign-in email
IDEA-029 | /export in Arya chat: preview then save as text; node 1/1 + browser download | feat: export the chat as text
IDEA-026 | each Arya reply has a collapsed list of the figures sent with that question (not claimed as used); browser with a fake model | feat: show figures sent with a question
IDEA-043 | missed reel questions get a 'Try again' list from the next day, cleared after right on two days; skip changes nothing; node 2/2 + browser | feat: retry missed reel questions
IDEA-005 | new html/next-30-days.html: dated salary/subs/premiums/maturities/lending with lowest point; everyday spending excluded and said so; node 4/4 + browser | feat: show the next 30 days of known money
IDEA-033 | Sign Out already ends all sessions (library default) but said 'this device': wording corrected, confirmation added; node 1/1; NOT checked against the live auth project | fix: say sign-out is for all devices and confirm
IDEA-039 | SKIPPED on web: it is about the phone app's saved vs live data; web market figures already carry dates | none
IDEA-020 | FD/RD (any deposit) can be tagged to a saved goal; totals per goal; node 3/3 + browser | feat: set deposits aside for a goal
T13 (backlog 21) | 'Save this plan' on retirement planner, dated snapshot, counts one plan a day; node 2/2 + browser | feat: save a retirement plan
T14 (backlog 22,171) | 'I did this' on each Money Score move, counts once per move; EN+HI; browser | feat: mark a Money Score move done
T15 (backlog 50, T-305) | Hindi marked beta in Settings and on the reels toggle; tests pass | copy: label Hindi as beta
IDEA-043 (note) | missed list key follows the reels prefix (finos_session_reels_web_missed), so it stays out of backups; reels tests 31/31
T17 (backlog 62) | finos-facts owns the income bands: guard test over every copy; fixed tax-calc (1L-2.5L was 175k/mo, now 150k). Copies not refactored to call it (would load facts on every page) | fix: one income band table
T20 (A2 list) | clear-local-data already covers new keys (all finos_*); masked email is opt-in | none
T22 | 19 new pages/scripts added to sw.js precache, cache version -2; offline/sw/reels tests pass; offline use not tried in a browser | fix: newer pages open offline
T23 | Lent and Next 30 days added to Tools quick links | feat: link lent and next-30 from Tools
T24 | Lent and Next-30 lines with names/amounts translated; item labels inside Next 30 (salary, premium, matures, owes you) still English | feat: Hindi for lent and next-30 lines
T16 (backlog 61) | 91 calculator pages with Supabase aborted: 0 script errors; of 14 that call it, 8 recalculated, 4 have no number inputs, 2 redirect to trackers (not exercised) | none needed
T18 | Hindi entries for the fixed strings in the new features (46 added) | feat: Hindi for new features
T19 | 12 pages x EN/HI x 320/375 x data/empty: no sideways scroll, no script errors | none
T28 | every visible control on 9 new/changed pages has a name; keyboard order and a screen reader NOT tried | none
T29 | damaged storage (6 kinds) and blocked storage on 9 pages: no script errors | none
T24 (rest) | Next 30 item labels now translated too | -
T25 (perf) | deferred the two loads that were mine (retirement save button; calc history until first touch or saved data). Run before this fix: home total 1034/1021, calculators 417/413, net-worth 482/471, settings 461/457, retirement 401/400, sip total 307/270, emi 291/270; not rerun after. Widget-injected scripts make these vary with load. Budgets unchanged | perf: load calc history only when needed
T39 | backlog rows 21,22,50,61,62,171 marked done | docs: mark backlog rows
T27 | 6 Python files for touched pages: 81 passed (before T30/32/35; money-score + i18n files rerun after) | none
T30 | EMIs on Next 30 days once an EMI day is chosen; node + browser | feat: show EMIs in the next 30 days
T32 | 'Copy reminder' on money lent; copies only, never sends; browser | feat: copy a lending reminder
T35 | a done Money Score move can be undone; redo not counted twice; browser | feat: undo a done move
T33 | Next 30 dates as an .ics file, names and amounts escaped; node 6/6; download not tried in a calendar app | feat: save the next 30 days to a calendar
T34 | saved retirement plans: change since the last one and a list of earlier ones; node 3/3 | feat: compare saved retirement plans
T31 | in-app reminders include dated money lent/borrowed; node 9/9 | feat: remind about lending due dates
T36 | life goals planner notes deposits tagged to a goal; browser | feat: show tagged deposits on goals
T37 | contrast OK dark+light on lent, next-30, retirement save; fixed lent/next-30 ignoring the light theme | fix: apply saved theme on the two new pages
T38 | rerun: now within budget calculators, settings, retirement; still over home total 1035/1021, net-worth 482/471, sip total 301/270, emi 291/270 | none
T40 | fund fee page ignored the light theme: fixed; login + FD goal picker OK | fix: fund fee page follows the theme
T41 | privacy text names lending, saved plans, masked email; browser | docs: privacy names new data
T42-45,48 | Hindi goal line; keyboard focus visible on Lent/Next 30; overdue label (47) + Hindi; hide-amounts paints both new pages | feat: label overdue lending
T46 | kept: a deleted goal's tag stays selectable and can be set to None | none
T49 | SKIPPED: Tools chips already link them; Track Finances card counts not worth touching | none
T50 | next: deploy-surface + node tests for touched files | none
T50,54 | calendar IDs follow date+name; lines folded at 75 bytes; node | fix: stable calendar IDs and folded lines
T51 | lending reminders carry no figure while amounts are hidden; node 17/17 with T50 | fix: keep hidden amounts out of reminders
T52,53 | checked: clear-data empties the IndexedDB snapshots store; no innerHTML in the new files | none
T55,56 | masked sign-in email no longer synced or put in backups | fix: keep the email hint on the device
T57 | checked: move and plan dates already use the local day | none
T58,59,62 | salary/EMI day up to 31 clamped to month end; 29 Feb renewal; trial ends labelled | fix: month-end dates in next 30 days
T60,61,63 | part repayment; double tap already safe; CSV with formula guard; 75 node tests + browser | feat: part repayments and CSV
T65,66,72 | tests/test_a2_pages_ui.py: 7 browser tests for the new features | test: browser tests for the new pages
T67,68,69 | Next 30 counts undated entries; Lent sorts by due date; search finds "udhaar" | feat: clearer lending lists
T70 | checked: fund fee maths already rejects out-of-range inputs | none
T71 | Net Worth loads the 20 KB importer on first use (stand-in keeps FinosImport.openDialog); precached; import + injection tests pass | perf: load importer on demand
T73 | docs/features/RECORDS_AND_NEXT30.md + README row | docs: describe lending and next 30 days
T74 | settings/privacy/backup/reminder tests: 113 passed, 2 failed under load (contrast, periodicsync), both pass alone. A2 list done; no further real tasks queued | none
T75-77 | A3-018: alerts + health-score (70 KB) inject after first render; 13 pages within budget (budgets were raised by 4f39cc9f; critical also within the old ones; home/sip/emi totals 8-23 KB over the old) | perf: load widget extras after first render
T78 | SKIPPED: full skill audit not worth it for two small pages already checked at 320/375, both themes, keyboard | none
T79,81,82 | Next 30 row layout; rows link to their page; lending delete has Undo | feat: undo delete and link next-30 rows
T80,83,84 | empty state already there; A3-017 is A1's; no bugs filed against these files | none
T85-88 | lent/next-30/net-worth+importer work offline (after a visit for net-worth); backup round trip keeps lending+plans, drops email hint; sync keys right; 3 tests pass | test: offline, restore and sync checks
READY P-01
READY P-02
READY P-03
READY P-04
READY P-05
READY P-06
READY P-07
READY P-08
READY P-09
READY P-10
READY P-11
READY P-12
READY P-13
READY P-14
READY P-15
READY P-16
READY P-17
READY P-18
READY P-19
READY P-20
READY P-21
READY P-22
READY P-23
READY P-24
READY P-25
READY P-26
READY P-27
READY P-28
READY P-29
READY P-30
READY P-31
READY P-32
READY P-33
READY P-34
READY P-35
READY P-36
READY P-37
READY P-38
READY P-39
READY P-40
READY P-41
READY P-42
READY P-43
READY P-44
READY P-45
READY P-46
READY P-47
READY P-48
READY P-49
READY P-50
READY P-51
READY P-52
READY P-53
READY P-54
READY P-55
READY P-56
READY P-57
READY P-58
READY P-59
READY P-60
READY P-61
READY P-62
READY P-63
READY P-64
READY P-65
READY P-66
READY P-67
READY P-68
READY P-69
READY P-70
READY P-71
READY P-72
READY P-73
READY P-74
READY P-75
READY P-76
READY P-77
READY P-78
READY P-79
READY P-80
READY P-81
READY P-82
READY P-83
READY P-84
READY P-85
READY P-86
READY P-87
READY P-88
READY P-89
READY P-90
READY P-91
READY P-92
READY P-93
READY P-94
READY P-95
READY P-96
READY P-97
READY P-98
READY P-99
READY P-100
READY P-101
READY P-102
READY P-103
READY P-104
READY P-105
READY P-106
READY P-107
READY P-108
READY P-109
READY P-110
READY P-111
READY P-112
READY P-113
READY P-114
READY P-115
READY P-116
READY P-117
READY P-118
READY P-119
READY P-120
READY P-121
READY P-122
LAST10 | users no longer told to run uvicorn/app.py/Ollama: market-intel, market-visualizer, stock-platform, financial-hub, finances.js, arya panel; guard tests/user-messages.test.js | fix: plain service-unavailable messages
LAST10 | same fix across ~15 files (guard now scans all html+js); inline scripts parse, i18n 18 pass, guard passes | stock-platform 'Ship it' section still shows internal commands: owner call
LAST10 | 11 edited pages opened at 360px: no script errors | verification only
