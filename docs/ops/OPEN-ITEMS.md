# Open items tracker (everything except hosting and deployment)

Started Nov 22 2026 from `docs/ops/PENDING.md` (the U-numbers are the same). Status: **Built** (code + test, uncommitted until you commit),
**Next** (buildable by an agent, not started), **You** (needs your access, a decision, a reviewer or a device), **Parked** (needs something that does not exist yet).
Backend hosting and the Vercel/Docker deploy work are deliberately out of scope here (U8 is parked: decision taken Nov 22, offline-only store build).

## A. Buildable work

| ID | Item | Status | Evidence / next step |
|---|---|---|---|
| A1 | U14.1 chart rounding under ~10 (JPYINR, XRP, DOGE) | **Built** | `_px()` in `services/arya-ai/data/market.py`; `tests/test_arya_phone_requests.py` |
| A2 | U14.2 NIFTY MIDCAP 50 shown twice with identical figures | **Built** | Cause: `INDEX_TICKERS` named the same index "NIFTY MIDCAP" while NSE returns "NIFTY MIDCAP 50"; one name now (`config.py`) |
| A3 | U14.9 `get_quote` gives the price time, not the call time | **Built** | `price_time` (NSE `lastUpdateTime`, as published; `None` from Yahoo, never guessed) |
| A4 | U14.10 `search_mf` says "list not loaded" instead of `[]` | **Built** | `/api/mf/search` -> 503; tool -> `{"error": ...}`; `mf_list_loaded()` |
| A5 | U14.4 bulk `GET /api/fundamentals?symbols=` | **Built** | `get_multiple_fundamentals` (8 workers, order kept, failures in place); test in `tests/test_arya_phone_requests.py`. Phone/web screener still call per-symbol: switch them to the bulk route |
| A6 | One income rule for `js/finos-context.js` and `FinosFacts.resolveIncome()` | **Built (rule + data)** | Context now applies the same 1e8 typo cap and exposes `income_precision` (`exact`/`bucket_midpoint`/`unknown`) on `budget_tracker`; parity test in `tests/facts.test.js` (28 passing). Not done: pages still do not print "about" for `bucket_midpoint`; `finos-facts.js` is still not loaded on any page |
| A7 | Flaky tests: `tests/test_arya_lazy.py` retry (timing), `tests/test_pwa_sw.py` periodicsync (order) | **Built** | periodicsync was already fixed (the PENDING note was stale); the retry test no longer relies on a fixed 400 ms wait. 3 clean runs of both files |
| A8 | Duplicate profile keys with unverified units | **Built (recorded, nothing aliased)** | `docs/agent-notes/profile-keys.md`: `finos_monthly_expenses` has no writer anywhere (dead key); `finos_age` is written only by the phone; income units confirmed as rupees per month. Follow-ups listed there |
| A12 | Phone screeners/research/sectors use the bulk fundamentals route | **Built** | `loadFundamentalsMany` (`mobile/lib/marketDataApi.ts`) asks `GET /api/fundamentals?symbols=` once per 30 symbols and falls back per symbol; rows matched by symbol. `mobile/__tests__/fundamentals-bulk.test.mts`; `tsc` clean. Not run on a device or against the live backend |
| A13 | Arya treats a bucket-midpoint income as approximate | **Built (one surface)** | `html/financial-hub.html` Arya prompt says "about ... only the midpoint of the range" when `income_precision` is `bucket_midpoint`. Other income readers (tax, insurance hub, track-finances) still show the midpoint as if exact |
| A14 | Tax pages used the profile bucket's midpoint over the exact income | **Built (bug fix)** | `html/tax.html` (2 places) now prefers the context income (exact beats bucket) over the bucket midpoint, so tax is no longer computed on e.g. ₹3 lakh a month when the user entered an exact salary. 79 tax tests + 27 JS tax tests pass |
| A15 | Web has no way to enter age; income select cannot say "not stated" | **Built** | `html/profile.html` + `js/profile.js`: optional Age field (18-100, writes `finos_age`, cleared = removed) and a blank "Prefer not to say" income option (an untouched save no longer stores `0-25k`). Not browser-tested; DOM checked only by `node --check` and the existing profile tests |
| A16 | Two landing-page tests failed after the Nov 19 redesign | **Built (tests only)** | The page was right (its 1.2 / 5 / 32 Lakh figures match the maths); the tests still looked for the old markup (`.timeline-card h4`, `.expense`). Now use `.tl__c h3`, the Paycheck tab and `#exp [data-cut]`. `tests/test_landing_pages.py`: 7 pass. A third failure from the full run was not identified: see the full-suite result |
| A9 | `js/i18n/hi.js` ~280 KB: split by page group | **Parked** | Only when it grows further (PENDING known quirk) |
| A10 | Supabase client weight (0.8 MB of the 3.5 MB Hermes bundle) | **Parked** | `mobile/lib/supabase.ts` would use `auth-js` + `postgrest-js` directly instead of `createClient`. Not done: it changes sign-in and needs a bundle measurement and a real sign-in test, and the Supabase project is unusable until B1 (and a new project) exist |
| A11 | U12 record sources (mfapi.in, Yahoo, 403 feeds) | **Built (already recorded)** | `docs/agent-notes/market-data.md` lines 15 and 24 |

## B. Needs you (nothing an agent can finish alone)

| ID | Item | What is needed |
|---|---|---|
| B1 | **U1 Supabase RLS (urgent)** | Run `supabase/profiles_rls.sql`, then `core_tables.sql`, `holdings.sql`, `tracker_snapshot.sql`; real sign-in test on web and phone; restart `arya-ai` |
| B2 | U9 account-deletion SQL | Run `supabase/delete_account.sql`; decide whether deleting a couple link also removes the partner's shared goals |
| B3 | U2, U7 legal | Counsel review; operator name, address, grievance officer; public privacy/support/deletion URLs |
| B4 | U3 feedback inbox | Endpoint + host, retention rule, reply policy |
| B5 | U4 Account Aggregator | Provider partnership and a credential-holding backend |
| B6 | U5, U10, U16, N2 Hindi review | Fluent reader for `js/i18n/hi.js`, `mobile/lib/i18nHi.ts`, reels, 104-row SML pack |
| B7 | U16 compliance | Compliance reader for tax/insurance/investing/scam wording; check tax reels against FY constants |
| B8 | U15 Learn figures | Verify Nifty move 23 Jul 2024 and Zomato listing price against exchange data |
| B9 | Tax notes for a CA | `js/finos-windfall.js` and `js/finos-gold-tracker.js` say "20% + indexation"; `html/tax.html` says 12.5% without it (post Jul 2024) |
| B10 | U6, U17 devices | `eas init`, Apple/Google accounts, builds, `docs/mobile/DEVICE_TEST_CHECKLIST.md` (incl. section J for reels) |
| B11 | U19 releases | Back up `~/finos-release-signing/`; per-release GitHub upload + `html/download.html` edit; Play/App Store not started |
| B12 | U11, U13 data decisions | Which phone keys never sync; trade-journal sync/OCR; real broker trade-book test files |
| B13 | U14.3, .5, .6, .7, .8 | Shareholding source, Polygon history symbol, licensed factor returns?, native tool calling?, NSE/BSE filings corpus for RAG |
| B14 | U18 recorded voice (optional) | Voice artist, budget, replace-the-phone-voice decision |
| B15 | U20 / SML | Router operating point (F3), second label reviewer (F4), 40 Hindi golden verdicts, claims labels, statement rows (F1), commit the small model files, help-improve consent wording |

## C. Housekeeping

- Uncommitted from this session: `services/arya-ai/*`, `tests/test_arya_phone_requests.py`, `tests/test_arya_lazy.py`, `tests/facts.test.js`, `js/finos-context.js`, `docs/agent-notes/profile-keys.md`, `js/finos-api.js` (`DEFAULT_GATEWAY`, null), `deploy/`, `docs/ops/OPEN-ITEMS.md`.
- The four old Finder duplicates (`services/alerts/* 2.py`, `services/market-intelligence/app 2.py`) were deleted on Nov 22 2026 (older, shorter copies, not in git).

## Log

- 2026-11-22: tracker created; A1-A5 built with tests (`tests/test_arya_phone_requests.py`, 5 tests; arya-ai suites 120 passing).
- 2026-11-22: A6, A7, A8 built; A10 parked (see rows).
- 2026-11-22: A12, A13, A14, A15 built. Python full-suite run was started earlier and had not reported; targeted suites (tax, profile, arya-ai, lazy, pwa) pass.
