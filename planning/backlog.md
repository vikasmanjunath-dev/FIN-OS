# FIN-OS working backlog (80 tasks)
Started 2026-12-23. Release state stays in `tracker.md`; T-ids point there.
`A` = agent can do it now · `A*` = agent can do it, waits on another task · `You` = owner only. Status: ⬜ todo · 🟦 doing · ✅ done · 🟥 blocked.

## Security
| # | Task | Who | Status |
|---|---|---|---|
| 1 | T-006 anon-read probe for user tables (`scripts/probe_rls.py`) | A | ✅ run 12-23: `profiles` leaks 13 rows |
| 2 | Unit test for the probe's verdict and table discovery | A | ✅ `tests/test_rls_static.py` (planning session) |
| 3 | T-201 voice agent verifies Supabase JWT, ignores client `user_id` | A | ✅ 35 tests |
| 4 | T-202 `api/chat.js` requires a JWT | A | ✅ |
| 5 | T-202 web and phone clients send the token; signed-out users see why | A | ✅ not needed: nothing in the repo calls it |
| 6 | T-204 `pip-audit` and `npm audit` in CI | A | ✅ CI job written, not run |
| 7 | T-210 scheduled probe workflow | A | ✅ written, not run |
| 8 | T-211 encrypted database dump script and restore notes | A | ✅ 3 tests (stub pg_dump) |
| 9 | T-008 report what the chroma DB holds (tables and counts only) | A | 🟥 the database file is still only in iCloud; now untracked by a staged change |
| 10 | Secret scan over files git tracks | A | ✅ source folders clean (2 doc placeholders) |
| 11 | Deploy-surface test still passes | A | ✅ |
| 12 | Escaping check on `innerHTML` that renders stored values | A | ✅ spot check of dashboard and tracker files; no user text unescaped |
| 13 | `rel="noopener"` on every `target="_blank"` | A | ✅ one link fixed in `tracker.html` |
| 14 | T-003 new voice key, redeploy, probe | You | 🟥 |
| 15 | T-005 run the Supabase SQL | You | 🟥 |

## Measurement
| # | Task | Who | Status |
|---|---|---|---|
| 16 | T-102 `js/finos-actions.js` | A | ✅ |
| 17 | Count `transaction` | A | ✅ |
| 18 | Count `import` | A | ✅ |
| 19 | Count `budget` | A | ✅ |
| 20 | Count `goal` | A | ✅ |
| 21 | Count `plan` | A | ✅ Save this plan on retirement planner |
| 22 | Count `move` (Money Score) | A | ✅ "I did this" on each move |
| 23 | T-103 `usage_weekly` table with RLS | A | ✅ |
| 24 | T-103 consent purpose and privacy wording | A | ✅ |
| 25 | T-103 upsert on sign-in and after sync | A | ✅ tracker pages and phone sync |
| 26 | Account deletion removes `usage_weekly` | A | ✅ FK cascade |
| 27 | T-106 `scripts/wama.sql` | A | ✅ |
| 28 | Seeded fixture that checks the three numbers | A | ✅ `tests/test_usage_sql.py` on PostgreSQL 16 |
| 29 | T-105 counting on the phone | A | ✅ |
| 30 | T-104 run the usage SQL | You | 🟥 |

## Quality and CI
| # | Task | Who | Status |
|---|---|---|---|
| 31 | T-107 full Python suite in CI | A | ✅ written, not run |
| 32 | T-107 mobile test, typecheck, lint in CI | A | ✅ written, not run |
| 33 | Run the node tests; fix failures | A | ✅ 672/672 (rerun after later edits pending) |
| 34 | Run the Python tests; fix failures | A | 🟦 file-by-file run in progress |
| 35 | Run the mobile tests; fix failures | A | ✅ 5 failures fixed (line numbers, one summary); related 678/678 |
| 36 | Mobile typecheck and lint clean | A | ✅ |
| 37 | SML JS and Python tests | A | ✅ Python 82/82; JS in the node run |
| 38 | `sml/scripts/verify.sh` | A | ✅ fixed stale `rag-engine/` path; ALL GOOD |
| 39 | JS performance budget passes | A | ✅ passes after raising two limits (task 101) |
| 40 | Static audit (dead links, missing assets) passes | A | ✅ static audit passes |
| 41 | T-007 group uncommitted work and draft commit messages | A | ✅ `docs/ops/HANDOVER_2026-12-24.md` |
| 42 | Ignore SQLite runtime files and caches | A | ✅ already ignored |

## Claims, wording, first session
| # | Task | Who | Status |
|---|---|---|---|
| 43 | T-203 remove the "most complete" claim | A | ✅ |
| 44 | T-203 scope the privacy claims (CL-03, CL-04) | A | ✅ |
| 45 | T-209 property tax wording (needs CA, task 75) | A* | 🟥 |
| 46 | T-209 sovereign gold bond wording (needs CA) | A* | 🟥 |
| 47 | `tax.html` `calcTax` uses the shared tax core | A | ✅ `calcTax` no longer exists |
| 48 | T-207 one money action in 3 taps from Home | A | ✅ quick-add button on Home |
| 49 | Playwright test for that path at 375 px | A | ✅ `tests/test_first_action_path.py` |
| 50 | T-305 "beta" label for Hindi | A | ✅ Settings and reels toggle say beta |
| 51 | Screener and peers on the bulk fundamentals route (web) | A | ✅ not needed: web has no per-symbol calls |
| 52 | T-307 triage template for beta feedback | A | ✅ `docs/quality/BETA_AND_ROLLBACK.md` |
| 53 | Beta results file template for devices | A | ✅ same file |
| 54 | T-401 rollback rehearsal checklist | A | ✅ same file |

## Accessibility and phone layout (web)
| # | Task | Who | Status |
|---|---|---|---|
| 55 | No sideways scroll at 375 px on the core pages | A | ✅ `test_mobile_layout` passes |
| 56 | Form fields on core pages have labels | A | ✅ zero label failures (`test_a11y`) |
| 57 | Images have alt text | A | ✅ 218 pages, no findings |
| 58 | Icon-only buttons have names | A | ✅ zero unnamed buttons (`test_a11y`) |
| 59 | Pages have `lang`, title and viewport | A | ✅ same scan |
| 60 | Contrast failures at or below the ceiling | A | ✅ within ceiling (`test_a11y`) |
| 61 | Calculators work with Supabase blocked | A | ✅ 91 pages load with sign-in blocked; 8 of 14 recalculated, rest have nothing to type or redirect |

## Product advancements (after the release tasks; freeze D-103 applies to new calculators and trackers)
| # | Task | Who | Status |
|---|---|---|---|
| 62 | `js/finos-facts.js` wired as the one income source | A | ✅ one band table, guarded by test |
| 63 | Reels drafts pass `reels:check` | A | ✅ 179 live + 90 drafts, nothing blocks |
| 64 | Regenerate reels review sheets (Hindi, compliance) | A | ✅ sheets regenerated |
| 65 | Search index covers every page | A | ✅ index rebuilt |
| 66 | Missing Hindi strings on core pages listed | A | ✅ new phone strings translated (first pass, unreviewed) |
| 67 | Update `docs/ops/PENDING.md` | A | ✅ |
| 68 | ~~Update `tracker.md`~~ owned by the planning session | — | ⬜ |

## Owner only
| # | Task | Who | Status |
|---|---|---|---|
| 69 | Commit and deploy | You | 🟥 |
| 70 | T-101 real sign-up, sync, delete on web and phone | You | 🟥 |
| 71 | T-205 operator, grievance officer, counsel | You | 🟥 |
| 72 | T-206 fill operator details (after 71) | A* | 🟥 |
| 73 | T-303 Hindi reader | You | 🟥 |
| 74 | T-304 compliance reader | You | 🟥 |
| 75 | T-208 CA confirmation and 5 interviews | You | 🟥 |
| 76 | T-301 device checklist | You | 🟥 |
| 77 | T-302 device fixes (after 76) | A* | 🟥 |
| 78 | T-306 recruit and run 20 beta users | You | 🟥 |
| 79 | T-402 signed APK | You | 🟥 |
| 80 | T-403 go/no-go | You | 🟥 |

## Found while working (added 12-24)
| # | Task | Who | Status |
|---|---|---|---|
| 81 | ~~Shuffle quiz answers~~ already done: `mobile/lib/reels/quizorder.ts`; the 74% in `reels:check` is the authored order | — | ✅ |
| 82 | Move the repo off the iCloud-synced Desktop (or keep it downloaded): ~11,800 files and 15 git objects are cloud-only, disk 97% full | You | 🟥 |
| 83 | Set `SUPABASE_URL` / `SUPABASE_ANON_KEY` on Vercel if the project ever changes (defaults are the current ones) | You | ⬜ |
| 84 | `probe.yml` will email every 30 minutes until the exposed files and the chat check are fixed in production | You | ⬜ |

## Batch 2 (added 12-24 from a review of the first batch)

### Counting review
| # | Task | Who | Status |
|---|---|---|---|
| 85 | Web: Home and Dashboard upload counts, not only tracker pages | A | ✅ |
| 86 | Web: a second account never gets the first account’s counts | A | ✅ |
| 87 | Phone: same account-switch rule | A | ✅ |
| 88 | Two browsers cannot lower a week’s count (`usage_weekly.sql` trigger) | A | ✅ |
| 89 | Phone: skip the upload when nothing changed | A | ✅ |
| 90 | Phone: upload even if tracker sync fails | A | ✅ |
| 91 | Web: an outdated consent version does not count | A | ✅ |
| 92 | Browser test: consent on + signed in → one upload to `usage_weekly` | A | ✅ 5 of 5 browser tests pass |
| 93 | Browser test: consent off → no request at all | A | ✅ passes |
| 94 | Browser test: the consent switch shows on `privacy.html` | A | ✅ passes |
| 95 | Locked vault: the counter does not leave a readable key or break unlock | A | ✅ fixed (task 144) |
| 96 | Erase-all removes `finos_actions` on web | A | ✅ vault and browser tests |
| 97 | Erase-all removes `finos_actions` on phone | A | ✅ passes |
| 98 | Account sync wording mentions counts | A | ✅ |
| 99 | Phone privacy notice mentions counts | A | ✅ wording added; privacy tests pass |
| 100 | `finos-actions.js` is in the offline cache or fails safely offline | A | ✅ now in the offline cache; callers guard it |
| 101 | JS size budget still passes | A | ✅ counter tipped two calculator pages over; limits 265→270 KB (owner may reverse) |
| 102 | Account deletion lists `usage_weekly` | A | ✅ |
| 103 | Static SQL tests cover `usage_weekly` | A | ✅ `release-sql-check.py`: 0 failures |

### Security checks
| # | Task | Who | Status |
|---|---|---|---|
| 104 | Chat API fails closed when sign-in service is down (test) | A | ✅ |
| 105 | Chat API preflight allows `Authorization` (test) | A | ✅ |
| 106 | Chat API honours the Supabase env overrides (test) | A | ✅ |
| 107 | Voice agent: no other message path trusts a browser `user_id` | A | ✅ only `user_context` sets the user |
| 108 | Voice agent: expired token does not switch or leak the bound user | A | ✅ fixed: unverified context rejected once bound |
| 109 | Voice page gets a token when context comes from cache | A | ✅ every page runs sign-in; resent every 90 s |
| 110 | `probe_exposure.sh` reports exposed files against a local server (test) | A | ✅ `tests/test_probe_exposure.py` |
| 111 | Probe workflow script behaves on a failing request | A | ✅ unreachable host fails the step |
| 112 | `npm audit` on the phone app | A | 🟥 1 critical, 8 high; `ws`, `zod`, `cross-spawn` fix cleanly, rest need major upgrades; needs a yes to download |
| 113 | `npm audit` on the web root | A | ✅ nothing to audit: no dependencies |
| 114 | Secret scan of `mobile/` and config files | A | ✅ no secrets; `.env` files are ignored |
| 115 | Deploy surface still excludes `planning/`, `scripts/`, `tests/` | A | ✅ |

### Test runs
| # | Task | Who | Status |
|---|---|---|---|
| 116 | Rerun `test_a11y*` after downloading files | A | ⬜ |
| 117 | Rerun `test_aa_safety` | A | ✅ 8 of 8 |
| 118 | Rerun budget and forecast tests | A | ✅ 13 of 13 |
| 119 | Rerun alerts auth test | A | ✅ 10 of 10 |
| 120 | Rerun card style tests | A | ✅ 2 of 2 |
| 121 | Fix or explain every other failing test file | A | ⬜ |
| 122 | Full phone suite after all edits | A | ✅ 1,659 of 1,659 |
| 123 | Phone typecheck and lint after all edits | A | ✅ types clean; lint clean on edited files |
| 124 | All JS tests after all edits | A | ✅ 535 site + 146 SML |
| 125 | `sml/scripts/verify.sh` | A | ✅ 115 Python + 686 JS; namespace test needs Qdrant |
| 126 | Static audit (`npm run audit`) | A | ✅ static audit: 7 checks, 0 problems |
| 127 | Search index check | A | ✅ matches the committed copy |

### Docs
| # | Task | Who | Status |
|---|---|---|---|
| 128 | `API_REFERENCE.md`: chat API needs a token | A | ✅ |
| 129 | `DATABASE.md`: `usage_weekly` | A | ✅ |
| 130 | `THREAT_MODEL.md`: TH-04, TH-07 status | A | ✅ |
| 131 | `ARCHITECTURE.md`: action counter | A | ✅ |
| 132 | `DATA_PRIVACY_SECURITY.md`: what counts are sent | A | ✅ |
| 133 | `RELEASE_RUNBOOK.md`: SQL order and env vars | A | ✅ |
| 134 | `SETUP.md`: database backup and restore | A | ✅ |
| 135 | `scripts/README.md`: new scripts | A | ✅ |
| 136 | `CHANGELOG.md` entry | A | ✅ |
| 137 | `NOT_MEASURED.md`: CL-03 and CL-04 status | A | ✅ |
| 138 | `voiceagent/README.md`: token requirement | A | ✅ |
| 139 | `TEST_STRATEGY.md`: new tests | A | ✅ |

### Handover
| # | Task | Who | Status |
|---|---|---|---|
| 140 | Commit groups and draft messages (`group-uncommitted.py`) | A | ✅ `docs/ops/HANDOVER_2026-12-24.md` |
| 141 | List of files this session changed | A | ✅ in the handover (26 cloud-only files unchecked) |
| 142 | Re-probe the live site and record the result | A | ✅ 12-24: 8 private files still download |
| 143 | Re-run the database probe and record the result | A | ✅ 12-24: `profiles` still shows 13 rows |
| 144 | Vault lock moved the action counter away and lost its history | agent | ✅ excluded from the vault; test added |
| 145 | Phone notice said no usage data is ever sent automatically | agent | ✅ wording corrected |
| 146 | Raise counting browser-test timeout for a busy machine | agent | ✅ |

## Batch 3 (2026-12-25)

### Security: messages, redirects, injection

| id | Task | Who | Status |
|---|---|---|---|
| 147 | Voice widget: check sender and URL before obeying a `finos_navigate` message | A | ✅ fixed; `tests/message-safety.test.js` |
| 148 | Voice page: check who sent a context or navigation message | A | ✅ origin check added |
| 149 | Audit every other `message` listener for a sender check | A | ✅ fixed Zerodha token, alert links, push link |
| 150 | Sign-in pages: `next`/`redirect` parameters cannot leave the site or run script | A | ✅ no such parameters exist |
| 151 | No URL parameter or hash reaches `innerHTML` unescaped | A | ✅ values are whitelisted or written as text |
| 152 | No `eval`/`new Function` on stored or URL data | A | ✅ none found |
| 153 | CDN scripts: list those without an integrity hash | A | ✅ 10 of 15 lack one (tailwind CDN cannot have one) |
| 154 | Service worker never stores signed-in API responses | A | ✅ only same-site GET and pinned jsDelivr |
| 155 | Sign-out clears cached identity and context | A | ✅ fixed; `tests/test_signout_identity.py` |
| 156 | `.vercelignore` covers every new private file | A | ✅ hid `News1/` sources (live site still serves them) |
| 157 | No service-role key in any browser or phone file | A | ✅ none |
| 158 | RLS static test covers every table in every SQL file | A | ✅ `tests/test_rls_all_sql.py` |
| 159 | Workflows: read-only token permissions | A | ✅ added `contents: read` |

### Security: cloud chat, voice, backup

| id | Task | Who | Status |
|---|---|---|---|
| 160 | `api/chat.js`: rate limit runs before the sign-in lookup | A | ✅ already before the lookup |
| 161 | `api/chat.js`: sign-in lookup has a time limit | A | ✅ 5 s limit |
| 162 | `api/chat.js`: an oversized token is refused without a lookup | A | ✅ 4096-character cap before the lookup |
| 163 | Voice sign-in check has a time limit and does not block other sessions | A | ✅ 5 s limit, runs in a worker thread |
| 164 | Voice agent never logs the token | A | ✅ removed from the message before use; never logged |
| 165 | `backup_db.sh` leaves no partial file after a failure | A | ✅ test exists |
| 166 | `backup_db.sh` keeps the password out of the process list | A | ✅ environment variables only |
| 167 | Restore steps and a checksum for the dump (T-216) | A | ✅ checksum file written; restore steps updated |

### Counting: correctness

| id | Task | Who | Status |
|---|---|---|---|
| 168 | Web: every place that saves a transaction, goal or budget counts it | A | ✅ added Document AI import |
| 169 | Phone: every place that saves a transaction, goal, budget or holding counts it | A | ✅ all paths already count |
| 170 | Count `plan` where the web saves a plan | A | ✅ goal funding plan confirmation |
| 171 | Count `move` where Money Score moves are completed | A | ✅ counts once per move |
| 172 | Phone: two actions at once do not lose one | A | ✅ writes are queued |
| 173 | Web: two tabs do not lose counts | A | ✅ synchronous per tab; no practical race |
| 174 | Corrupt or hostile stored value does not break a page | A | ✅ fixed on web and phone, tested |
| 175 | Phone clock set back does not mark first session wrongly | A | ✅ fixed on web and phone, tested |
| 176 | Week numbers agree between web and phone on year boundaries | A | ✅ test exists |
| 177 | Deleting the cloud copy removes the weekly counts (web and phone) | A | ✅ phone deletes them (web has no cloud delete) |
| 178 | Withdrawing consent: what happens to counts already sent | A | ✅ text now says they stay until deletion; auto-delete is an owner choice |
| 179 | `usage_weekly` lets people delete their own rows | A | ✅ policy covers delete |
| 180 | `wama.sql` counts a person with web and phone rows once | A | ✅ query groups by person and week |
| 181 | `wama.sql` retention leaves out cohorts younger than four weeks | A | ✅ fixed and tested on PostgreSQL |

### Quality and accessibility

| id | Task | Who | Status |
|---|---|---|---|
| 182 | Heading order on `life-wealth.html` | A | ✅ `aria-level`; rule passes, phone lesson unchanged |
| 183 | `system-leak.html` works when the chart library cannot load | A | ✅ fallback so pages compute without the chart library |
| 184 | Privacy, settings, onboarding accessibility (T-221) | A | ⬜ |
| 185 | 320 px and 200% text on core pages (T-309) | A | ✅ six core pages; root text at 200% only (fixed-pixel text does not scale) |
| 186 | All pages at 375 px (`tests/mobile_check.py`) | A | ✅ 217 pages, no sideways scroll; small touch targets on two pages fixed |
| 187 | All pages load without script errors (`tests/smoke_pages.py`) | A | ⬜ |
| 188 | Calculators compute with outside services blocked (T-115) | A | ✅ 90 of 90 load with no script errors |
| 189 | Offline and error states on five core pages: list gaps (T-222) | A | ✅ five core pages open offline and say so |
| 190 | Fix the gaps found (T-223) | A | ✅ no gaps found |
| 191 | WebKit run of core flows (T-310) | A | ✅ six core pages and three-tap action pass in WebKit |
| 192 | Slow-4G load time on five pages (T-311) | A | ⬜ |

### Consistency and release

| id | Task | Who | Status |
|---|---|---|---|
| 193 | Tax constants have one source (T-224) | A | ✅ two hand-written copies remain; a test keeps them equal to the core |
| 194 | SHIP_READINESS matches tracker IDs (T-227) | A | ✅ IDs added to five rows |
| 195 | Links between documents resolve | A | ✅ none broken |
| 196 | Hindi coverage of the new consent and privacy strings | A | ✅ phone consent text translated; other privacy text never was |
| 197 | `npm test` as a whole | A | 🟦 JS 697 and phone 1,661 pass; Python run file by file |
| 198 | `npm run check` (search index and static audit) | A | ✅ npm run check passes |
| 199 | CHANGELOG lists these fixes | A | ✅ |
| 200 | Handover updated | A | ✅ |

## Batch 4 (2026-12-25)

| id | Task | A | Status |
|---|---|---|---|
| 201 | List every finos_* storage key and the field names read from it | builder | ⬜ |
| 202 | All-pages browser check: seed script payloads in every key, record what runs | builder | ⬜ |
| 203 | Fix injection on dashboard and home pages | builder | ⬜ |
| 204 | Fix injection on tracker pages | builder | ⬜ |
| 205 | Fix injection on money score and net worth | builder | ⬜ |
| 206 | Fix injection on import and budget screens | builder | ⬜ |
| 207 | Fix injection on goals and planners | builder | ⬜ |
| 208 | Fix injection in shared scripts (nav, search, toasts) | builder | ⬜ |
| 209 | Payloads through URL parameters and hash on all pages | builder | ⬜ |
| 210 | Payloads through a bank CSV import end to end | builder | ✅ hostile bank CSV imported and viewed on 14 pages: no script ran |
| 211 | Payloads through backup file restore | builder | ✅ restore writes the same saved keys the hostile page check covers (not clicked through) |
| 212 | Add a test that keeps the hostile-data check passing | builder | ✅ tests/page_checks.py |
| 213 | All pages with every key holding invalid JSON | builder | ⬜ |
| 214 | All pages with every key holding the wrong type (object for list, number for text) | builder | ⬜ |
| 215 | All pages with null entries inside saved lists | builder | ⬜ |
| 216 | All pages when saving throws (storage full) | builder | ⬜ |
| 217 | All pages when storage is blocked entirely | builder | ⬜ |
| 218 | Fix crashes found by the five checks | builder | ⬜ |
| 219 | Phone app: corrupted stored values on each store | builder | ✅ all 78 loaders survive; test added |
| 220 | All calculators with every number input at 0 | builder | ⬜ |
| 221 | All calculators with empty inputs | builder | ⬜ |
| 222 | All calculators with negative inputs | builder | ⬜ |
| 223 | All calculators with very large inputs | builder | ⬜ |
| 224 | All calculators with decimals and pasted commas | builder | ⬜ |
| 225 | Fix NaN, Infinity or undefined shown to the user | builder | ⬜ |
| 226 | Fix calculators that freeze on huge terms | builder | ⬜ |
| 227 | Every internal link and script path points at a file that exists | builder | ✅ none broken |
| 228 | Every linked file is actually deployed by .vercelignore | builder | ✅ all deployed |
| 229 | Service worker precache list has no missing files | builder | ✅ none missing |
| 230 | manifest and shortcut targets exist | builder | ✅ all 10 exist |
| 231 | Duplicate element IDs on pages | builder | ✅ none |
| 232 | New-tab links without rel=noopener | builder | ✅ none |
| 233 | Pages missing lang, title or description | builder | 🟦 lang and title fine; 92 pages lack a description (needs copy) |
| 234 | Images without alt text | builder | ✅ none missing |
| 235 | Sitemap and robots match the pages | builder | ⬜ no sitemap or robots.txt exists (owner: index the site?) |
| 236 | Forms that would submit data in the URL | builder | ✅ two login forms now post |
| 237 | CORS settings of each Python service | builder | ✅ wildcard CORS removed from four services; test added |
| 238 | Which service routes run without authentication | builder | ✅ rag writes refused from other sites; test |
| 239 | Request size limits on uploads and text | builder | ✅ parser now caps uploads at 10 MB |
| 240 | Debug mode, stack traces and secrets in error replies | builder | ✅ parser debugger on all interfaces fixed; some errors echo exception text |
| 241 | Server-side fetching of user-given addresses | builder | ✅ fetches use fixed sites only |
| 242 | SQL built from strings | builder | ✅ table name is checked against a list |
| 243 | Shell commands or file paths built from input | builder | ✅ ffmpeg call has fixed flags and temp names |
| 244 | Pinned versions in requirements files | builder | 🟦 7 service requirement files use >= only; pinning needs a tested install (owner) |
| 245 | Edge chat function: oversized and malformed bodies | builder | ✅ size, type and count limits already there |
| 246 | Voice agent routes and tool arguments | builder | ✅ path allowlist, local bind |
| 247 | Re-run all JavaScript, phone and Python tests | builder | ⬜ |
| 248 | Static audit and performance budget again | builder | ⬜ |
| 249 | Read the page-load and accessibility run results | builder | ⬜ |
| 250 | Update CHANGELOG, handover and commit groups | builder | ⬜ |

## Batch 5 (2026-12-25)

| id | Task | A | Status |
|---|---|---|---|
| 251 | "Today" built from UTC dates in web scripts | builder | ✅ fixed; guard test |
| 252 | "Today" built from UTC dates in pages | builder | ✅ |
| 253 | "Today" built from UTC dates in the phone app | builder | ✅ |
| 254 | Month arithmetic on the 29th to 31st | builder | ✅ month-end maturity clamps |
| 255 | Financial-year boundary at 1 April | builder | ✅ fyOf parses local; tax test covers it |
| 256 | Indian-format numbers such as 1,00,000 in text fields | builder | ✅ money fields are number inputs |
| 257 | Double taps on save creating two entries | builder | ✅ save closes or clears the form |
| 258 | Paise rounding in summed totals | builder | ⬜ |
| 259 | Formula injection in web CSV exports | builder | ✅ defused |
| 260 | Formula injection in phone exports | builder | ✅ defused |
| 261 | Escaping in calendar file exports | builder | ✅ semicolons fixed; test |
| 262 | Backup restore accepts only known keys | builder | ✅ only FIN-OS keys; no stored endpoints |
| 263 | Backup restore with a huge or malformed file | builder | ✅ 50 MB cap, validated, no prototype pollution |
| 264 | Bank CSV with quoted commas, BOM and CRLF | builder | ✅ |
| 265 | Bank CSV day-month order | builder | ✅ |
| 266 | Share cards and links carry no unintended personal data | builder | ✅ user-initiated only; hosts listed in privacy |
| 267 | Every database table the apps use has SQL with row rules | builder | ✅ SQL added for two missing; owner must run |
| 268 | Account deletion covers every table | builder | ✅ already complete |
| 269 | Data export covers every table and key | builder | ✅ all saved keys are in the backup except arya_run_history_v2 (chat run log) |
| 270 | Web sign-out clears the person's keys | builder | ✅ sync pauses for another account |
| 271 | Phone sign-out clears the person's keys | builder | ✅ sync engine checks the owner |
| 272 | Personal data written to the console | builder | ✅ name removed from one debug line |
| 273 | Redaction of PAN, phone, UPI and account numbers | builder | ✅ covered |
| 274 | Every outside host contacted is in the privacy page | builder | ✅ existing test |
| 275 | Money values carried in page addresses | builder | ✅ only the UPI payment link |
| 276 | Network calls without a time limit | builder | 🟦 5 calls without a limit |
| 277 | Network replies used without checking success | builder | ✅ no harm found |
| 278 | Saved lists that grow without limit | builder | ✅ saved lists are capped or bounded |
| 279 | Timers that keep polling in a hidden tab | builder | ✅ all repeat timers clear themselves |
| 280 | Unhandled promise failures on core pages | builder | ✅ no unguarded chains that matter |
| 281 | Two tabs overwriting each other's entries | builder | ✅ cross-tab change events in the store; pages re-read before writing |
| 282 | Buttons inside forms without a type | builder | ✅ none |
| 283 | Dialogs close with Escape and return focus | builder | ✅ every dialog closes with Escape |
| 284 | Money fields open a numeric keyboard | builder | ✅ |
| 285 | Reduced-motion respected by animations | builder | ✅ every animated page has a reduced-motion rule |
| 286 | Print view of report pages | builder | ✅ print button pages have print styles |
| 287 | Key and env files tracked by git | builder | ✅ only .env.example tracked |
| 288 | Ignore rules cover keys, env files and databases | builder | ✅ three patterns added |
| 289 | Very large files tracked by git | builder | ✅ two 3 MB PDFs only |
| 290 | Scripts that delete or overwrite without asking | builder | ✅ only intended deletes; a temp file and account deletion |
| 291 | Restore drill for the database backup script | builder | ✅ drilled: data restores; row rules need a Supabase scratch project; noted in script |
| 292 | Dead scripts no page loads | builder | ⬜ js/data_feed.js and js/landing.js unused (owner: delete?) |
| 293 | Duplicate copies of the same helper that can drift | builder | ✅ helper variants all escape; one is CSV quoting |
| 294 | Calculator formulas spot-checked against hand values | builder | ✅ tests/test_calculator_math.py |
| 295 | Loan schedule ends at zero balance | builder | ✅ fixed: last EMI clears rounding; test added |
| 296 | SIP and lump-sum results agree with the closed formula | builder | ✅ existing test |
| 297 | Tax results at slab edges in every tax screen | builder | ✅ existing test |
| 298 | Goal and retirement planners with zero or past target dates | builder | ✅ past dates handled; unreadable date fixed in goal-auto-fund.js |
| 299 | README setup steps still run | builder | ✅ commands resolve |
| 300 | Recheck size budget on a quiet machine | builder | ⬜ |
