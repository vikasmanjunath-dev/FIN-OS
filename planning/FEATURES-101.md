# FIN-OS 101 features (A5 writes, A4 builds in order)
2026-12-27 · rules: on-device first, no fake data, no investment advice, saved text escaped, a node test per logic module, 375px + keyboard. "New" = check the module first; if it already does it, log and skip.
Files are under `js/` as `finos-<name>.js` unless a path is given. Data keys start `finos_`. Acc = acceptance.

## 1. Money core (log, import, budget, goals, score)
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-001 | Unspent budget vanishes → per-category rollover, opt-in | budget, budget-ui; `rollover` flag per category | March surplus raises April limit; off = unchanged; test overspend | double carry on re-run |
| F-002 | One bill, many categories → split transaction | budget-ui, store; `splits[]` | parts must sum to total; reports count parts | old readers ignore splits |
| F-003 | Repeated recategorising → "always file <merchant> here" rule | budget, statement-import; `finos_rules` | next import applies it; rule list can delete | over-broad match |
| F-004 | Wrong edit is permanent → undo last 10 changes | store; ring buffer | undo restores delete, edit, import | quota |
| F-005 | Month end surprise → spend pace line "safe per day" | budget-ui | (limit-spent)/days left; never negative; test day 1 and last | month boundary/timezone |
| F-006 | Goal date slips silently → required monthly amount + on-track badge | life-goals, goal-optimizer | past date, 0 target handled | rounding |
| F-007 | Cannot tell what a delay costs → goal "start 6 months later" comparison | life-goals | shows extra per month; matches formula test | return assumption shown |
| F-008 | Score moves without reason → "what changed" per pillar since last month | money-score (history) | deltas sum to total change | first month: empty state |
| F-009 | Irregular income → income smoothing view (3/6-month average) | budget | toggle affects limits preview only | few months of data |
| F-010 | Annual bills ambush → sinking-fund planner from subscriptions + reminders | new sinking.js; reads subscriptions | monthly set-aside per bill; paid bill rolls a year | duplicate with goals |

## 2. Calculators + tax
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-011 | Results lost on leave → shareable input link (query string, numbers only) | new calc-link.js on `calculators/*/*.html` | reload reproduces result; non-numbers ignored | injection: parse with Number |
| F-012 | Cannot keep options → save and compare 3 scenarios (8 pages already compare; do the rest) | new calc-scenarios.js; `finos_scenarios` | add, rename, delete; table diff | key clash |
| F-013 | No paper copy → print view of inputs, result, assumptions | css/print.css; no calculator has it | print preview shows no nav | charts blank in print |
| F-014 | Numbers without years → CSV of yearly schedule (SIP, EMI, PPF) | calc-link.js shared exporter | opens in sheet; formula cells neutralised | large tenures |
| F-015 | Lakh/crore misread → live words under money inputs | format.js | 12500000 → "1.25 crore"; blank = hidden | a11y: not announced twice |
| F-016 | Returns look certain → pessimistic/expected/optimistic band on SIP, goal, retirement | montecarlo.js reuse | seeded test reproducible | read as promise: label |
| F-017 | Inflation forgotten → "in today's rupees" toggle | calc-link.js | real value = nominal/(1+i)^n test | double-applied inflation |
| F-018 | Old vs new regime unclear → break-even deduction figure | taxcore.js; `tax & salary/oldnew.html` | at that figure both taxes equal ±1 rupee | 87A edge |
| F-019 | Advance tax missed → due-date amounts from estimate, add to reminders | taxdates, reminders | 15/45/75/100% cumulative test | TDS already paid input |
| F-020 | tax.html uses stale slabs → switch its calcTax to FinosTaxCore | html/tax page, js/tax.js | guard test like other tax pages | two sources |

## 3. Command Hub trackers
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-021 | FD matures unnoticed → maturity reminders, ICS export | fd-tracker, reminders | 30/7-day items; past maturity flagged | duplicates on edit |
| F-022 | No FD ladder view → month-wise maturity bars | fd-tracker | totals equal list | empty state |
| F-023 | PPF deposit after 5th loses interest → deposit-by-5th nudge | ppf-tracker | shows in April–March only when useful | rate is user-editable |
| F-024 | EPF rate unknown → projected balance with editable rate | epf-tracker | 0% and blank safe | label as estimate |
| F-025 | NPS split invisible → E/C/G allocation + age note | nps-tracker | sums 100 | not advice |
| F-026 | Gold value stale → "price as of" date + stale warning | gold-tracker | >7 days warns | no auto price |
| F-027 | Crypto tax surprise → per-lot 30% + 1% TDS estimate with FIFO | crypto-tracker | lot test incl. loss (no set-off) | law change: dated note |
| F-028 | SIP missed instalment unseen → expected vs logged check | sip-tracker | month list with gaps | pause periods |
| F-029 | Subscription price hikes unnoticed → price history + rise flag | subscriptions; `prices[]` | change records date | migration |
| F-030 | Trackers empty on new device → one export/import for all trackers with preview | tracker-sync, store | counts shown before apply; undo | overwrite |

## 4. Portfolio / stock tools
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-031 | Concentration hidden → top-holding and sector share warning | portfolio-analytics | >25% flagged; unit test | missing sector |
| F-032 | Invested vs value only → XIRR per holding from dated buys | portfolio-analytics | matches XIRR calculator | no dates: say so |
| F-033 | Tax on sale unknown → LTCG/STCG preview per holding | tax-harvest, taxcore | exemption applied once | holding-period edge |
| F-034 | Harvest window missed → FY-end unused exemption card | tax-harvest | uses booked gains input | advice wording |
| F-035 | Drift unnoticed → target allocation and drift bands | rebalancer | ±5% bands; suggests amounts only | rounding |
| F-036 | Re-import duplicates → portfolio import diff (new/changed/removed) | portfolio-import | second import = no change | name matching |
| F-037 | Dividends uncounted → dividend log + yield on cost | new dividends.js | FY totals | TDS field |
| F-038 | MF overlap unknown → category overlap from user tags | portfolio-analytics | no external data claimed | partial tags |
| F-039 | Price age hidden → per-quote timestamp and offline state | Porfolio Analyser v10 | offline shows last saved with date | backend down |
| F-040 | Huge page slow → lazy-render portfolio tabs | Porfolio Analyser v10 | first paint script time halves; tabs still work | init order |

## 5. TradeJournal / TradeBook (map `TradeJournal/` first)
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-041 | No reason recorded → setup + mistake tags | TradeJournal; `tags[]` | filter by tag | migration |
| F-042 | Win rate only → expectancy and R-multiple | TradeJournal stats | test with all-loss set | divide by zero |
| F-043 | Charges ignored → net P&L with brokerage/STT inputs | TradeJournal | gross minus charges | rate defaults editable |
| F-044 | Overtrading unseen → daily limit warning (user-set) | TradeJournal | fires at limit, dismissible | nagging |
| F-045 | No calendar → P&L heatmap with keyboard cells | TradeJournal | colour not only signal | 375px width |
| F-046 | Broker CSV retyped → import with column mapping and preview | TradeJournal | bad rows listed, none silently dropped | formula cells |
| F-047 | Position size guessed → size-from-risk inline on new trade | reuse risk calculator maths | 0 stop distance rejected | — |
| F-048 | Drawdown unknown → equity curve + max drawdown | TradeJournal | fixture value test | order by close date |
| F-049 | No review habit → weekly review prompt from own numbers | TradeJournal | empty week skipped | — |
| F-050 | FY turnover for ITR → F&O turnover and P&L summary export | TradeJournal, itr-summary | FY April–March test | disclaimer |

## 6. Arya (panel, chat API, voice)
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-051 | Answer source unclear → "from your data / general" label | arya-sidebar-panel | label on every reply | wrong label |
| F-052 | Long answer lost → copy and save reply to notes | arya-sidebar-panel | stored escaped | quota |
| F-053 | Cannot stop a reply → Stop button on stream | arya-sidebar-panel | aborts fetch; partial kept | double send |
| F-054 | Offline = dead box → on-device answers for balance, budget, goal questions | facts.js | works with network blocked | wrong match: show what was read |
| F-055 | Privacy doubt → "what Arya can see" sheet with per-source off | context.js | off source absent from payload (test) | stale cache |
| F-056 | History grows forever → clear and auto-expire 30 days | arya-sidebar-panel | expired removed on open | — |
| F-057 | Action needs typing → confirm card for "add expense" | actions.js | nothing written before confirm | misparse |
| F-058 | API abuse → per-user rate limit with friendly wait | api/chat.js | 429 with retry seconds | shared IPs |
| F-059 | Prompt injection from saved data → delimit and length-cap context | api/chat.js, context.js | hostile note stays quoted (test) | model behaviour varies |
| F-060 | Voice unclear → show transcript and edit before send | voiceagent page | denied mic has message | browser support |

## 7. Auth, sync, privacy, consent
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-061 | Unsure if saved → sync status chip with last time | tracker-sync | offline/queued/synced states | false "synced" |
| F-062 | Silent overwrite → conflict choice (mine/theirs) | tracker-sync | two-device test | complexity |
| F-063 | Export is opaque → readable data report by category | store, privacy | every registry key listed | missing key: guard test |
| F-064 | Delete is partial → "erase everything" with receipt | store, vault | keys, caches, IndexedDB empty (test) | destructive: type to confirm |
| F-065 | Shared computer → auto-lock vault after idle | vault | locks at N minutes | data loss: none |
| F-066 | Backups forgotten → backup age reminder | reminders, vault | >30 days | nagging |
| F-067 | Consent buried → consent history list | privacy | timestamped entries | — |
| F-068 | Password mistakes → strength hint and show toggle | login.html | a11y labelled | no logging |
| F-069 | Session expiry loses form → keep inputs, re-ask sign-in | store | inputs survive | stale data |
| F-070 | No demo without data → clearly labelled sample profile, one-click removal | store namespace | never mixes with real | mistaken as real |

## 8. Mobile app (`mobile/`)
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-071 | Slow entry → quick-add sheet with recent categories | mobile app | 3 taps to save | — |
| F-072 | Privacy in public → hide amounts toggle | theme/store | all amounts masked | missed screen |
| F-073 | Unlock → biometric gate, opt-in | expo-local-authentication | fallback passcode | device support |
| F-074 | Offline entries lost → queue and retry | sync module | airplane-mode test | duplicates: ids |
| F-075 | No bill alerts → local notifications | expo-notifications | denied state handled | timezone |
| F-076 | Empty screens blank → empty states with next action | screens | every list | — |
| F-077 | Text clipped at large font → font scaling pass | screens | 200% no clipping | layout |
| F-078 | Screen reader unlabeled → accessibility labels | screens | all controls named | — |
| F-079 | Goals absent on phone → goals screen read + add | screens | same maths as web (shared test) | drift |
| F-080 | Score absent → Money Score card | port money-score | equal to web on fixture | drift |

## 9. Learn + money reels
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-081 | Lose place → resume where left | reels, learn-nav | reload returns | — |
| F-082 | Nothing kept → save reel list | reels | add/remove, offline | — |
| F-083 | No recall → 2-question check after a topic | new quiz data from reviewed text only | answers explained | accuracy review |
| F-084 | Hard words → tap glossary | glossary data | keyboard reachable | coverage |
| F-085 | Autoplay costs data → data saver | reels | no prefetch when on | — |
| F-086 | Sound assumed → captions on by default | reels | toggle remembered | — |
| F-087 | Watch, no action → "do it now" link to calculator | reel metadata | link test: all resolve | — |
| F-088 | Stale tax facts → "checked on" date per card | reel content | missing date fails check | review load |
| F-089 | Wrong content → report button (on-device feedback) | feedback.js | stored, no auto send | — |
| F-090 | Hindi gaps → missing-string report in checks | scripts, i18n | CI-style count | translation quality |

## 10. Backend, PWA/SW, performance, a11y
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-091 | Stale app after release → "update available, reload" | sw.js, pwa register | shows once; unsaved input kept | loop |
| F-092 | Offline 404 → offline page listing cached tools | sw.js, offline.html | network off test | cache size |
| F-093 | Services crash opaque → `/health` on all backends | services/* | 200 JSON; no secrets | — |
| F-094 | No error picture → opt-in on-device error log in feedback export | feedback.js | redacted | PII |
| F-095 | Oversized request → body limits and timeouts | api/*, services/* | 413/504 tests | real large files |
| F-096 | Slow first load → page-weight budget for all pages, not two | tests/perf_budget.json | fails on growth | noise |
| F-097 | Keyboard users lost → skip link and focus order audit test | tests | every page | false fails |
| F-098 | Motion sickness → reduced-motion sweep test | tests | no long animation when reduced | — |
| F-099 | Zoom 200% breaks → reflow test at 320px | tests | no horizontal scroll | tables |
| F-100 | Inline script blocks CSP → externalise 10 worst pages | docs/security/CSP_INLINE.md | pages work, no inline | order bugs |
| F-101 | Many tools, no next step → "today" card: top 3 actions from reminders, budget, goals, score | new today.js on dashboard | each links to its source; empty state honest | ranking opinions: show why |

## Batch 2 (F-102…125, 2026-12-27) — follow-ons from what shipped or was skipped
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-102 | Links/scenarios miss 15 calculators → load shared script there | calculators without calc-explainer | link, save, print work on each | layout |
| F-103 | Range only on SIP → add to goal and retirement | goal/retirement pages, montecarlo | seeded test | label as estimate |
| F-104 | Today's-rupees only on SIP → goal, PPF, retirement | calc pages | formula test | double inflation |
| F-105 | Carry changes when limit edited → store limit per month | finos-budget `limitHistory` | old carry unchanged after edit | migration |
| F-106 | Splits silently drop when amount edited → warn and re-split | finos-budget-ui | edit flow test | — |
| F-107 | Rules only from expense list → add rule from import preview | statement-import | applies to preview rows | over-match |
| F-108 | Undo invisible → "Undo" toast after delete/split | budget-ui, toast | keyboard reachable 10s | focus steal |
| F-109 | Hide amounts skips charts and inputs → cover them | finos prefs, chart plugin | no rupee figure readable | a11y name leaks value |
| F-110 | Stop/Copy untested with real stream errors → error state + retry | arya panel | aborted and failed differ | double send |
| F-111 | No "what Arya can see" sheet (if F-055 not shipped) | context.js | off source absent in payload | — |
| F-112 | Dividend log not in backups? → register key, export, erase | store registry | guard test lists it | — |
| F-113 | New keys missing from privacy registry → audit finos_rules, finos_scenarios, finos_dividends | privacy, store | registry test fails on unknown key | — |
| F-114 | Scenario storage unbounded across pages → size cap + clear | calc-explainer | quota error shown, not swallowed | — |
| F-115 | Print not checked on dark themes → print test | css, tests | black on white computed | — |
| F-116 | CSV helpers duplicated → one safe CSV function | new finos-csv.js | formula cells neutralised test | regressions |
| F-117 | Escape helpers duplicated (T-619) → one helper | new finos-esc.js | callers use it; sweep clean | wide edit |
| F-118 | New unescaped `${x.name}` can return (T-620) → static guard | tests | fails on a seeded sample | false alarms |
| F-119 | Offline list is bare file names → titles and groups | sw.js | 375px, keyboard | — |
| F-120 | Maturity .ics only for FD → also bills and advance tax | calendar | UID stable | duplicates |
| F-121 | SIP missed months not in score/forecast → feed them | money-score | fixture test | score jump: explain |
| F-122 | Set-aside not in budget → optional "Bills reserve" line | budget | toggle; no double count | — |
| F-123 | Concentration warning lacks action → show rupees to move under 25% | portfolio-analytics | maths test; no product advice | advice wording |
| F-124 | TradeBook FY summary has no screen view → table before download | TradeJournal/fy-summary | matches CSV | — |
| F-125 | Skip link/targets regressions → per-page check for new controls | tests | 44px, labelled | flaky load |

## Batch 3 (F-126…150, 2026-12-28) — reliability and trust; ship after launch unless fixing a defect
| ID | Problem → feature | Files + data | Acc | Risk |
|---|---|---|---|---|
| F-126 | Page weight over budget (R-013) → lazy-load feature scripts | dashboard, sip pages | perf_budget test passes unchanged | load order |
| F-127 | markets.js offload stalls tests → fail fast on cloud-only files | tests/smoke_pages.py | named error, not timeout | — |
| F-128 | a11y run needs quiet machine → one page per test, retry load once | tests/test_a11y.py | same assertions | longer run |
| F-129 | Sweep takes hours → changed-pages mode by mtime | injection_sweep.py | `--since` runs only those | missed shared js: include all |
| F-130 | Voice page and secrets share a folder (A3-003) → split | voiceagent/ | secrets not under served root | paths |
| F-131 | No storage-full message → one warning when a save fails | finos-store | quota test shows toast | silent writers elsewhere |
| F-132 | Corrupt saved JSON hides data → recover screen with export of raw | finos-store | bad value test | — |
| F-133 | Restore preview lacks counts of removed keys → show all | settings | fixture diff | — |
| F-134 | Unknown `finos_` keys escape backup → registry guard | tests | new key fails until registered | noise |
| F-135 | Month boundary bugs → fixed-clock tests for budget, pace, set-aside | tests | 31→1, leap day | — |
| F-136 | UTC date guard misses variables → widen rule | tests/local-date | seeded sample fails | false alarms |
| F-137 | Two tabs overwrite each other → storage event refresh | store | two-context test | loops |
| F-138 | Undo lost on import of backup → note in UI | budget-ui | message seen | — |
| F-139 | Today card opaque → "why this" line per item | today | source named | — |
| F-140 | Today card nags → dismiss till tomorrow | today | returns next day | — |
| F-141 | Advance-tax ignores paid instalments → paid amounts | tax page | balance test | — |
| F-142 | FD reminder ignores closed deposits → closed flag | fd-tracker | no reminder | migration |
| F-143 | Goal badge assumes steady saving → show the assumption | life-goals | visible text | — |
| F-144 | Score history month-end only when opened → note gaps | money-score | missing month says so | — |
| F-145 | Print omits date → print date and assumptions | calc print css | present in print | — |
| F-146 | CSV has no BOM; ₹ breaks in Excel → add | csv helper | opens correctly | — |
| F-147 | Arya Stop leaves half sentence unmarked → "stopped" tag | panel | tag shown | — |
| F-148 | Hidden amounts resets on new device → include in backup prefs | prefs | restore test | — |
| F-149 | Offline page stale after release → show cache version | sw.js | visible | — |
| F-150 | Owner cannot see release health → one `scripts/status.sh` (probe, tests, budget) | scripts | exit non-zero on fail | live probe is read-only |

Trace: batch 2/3 → R-013 (F-126), R-015 (F-130), KR2.x reliability (F-127…129, 131…137, 150); all others parked until after launch unless fixing a defect.
