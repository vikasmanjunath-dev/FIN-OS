# Tasks: personalization cards (2026-12-25)
Scope: `js/finos-personalization.js`. Evidence: `tests/nudge-escape.test.js` and a Chromium run with hostile names.

| # | Area | Task | Status |
|---|---|---|---|
| 1 | Escaping | Nudge title and body escaped | VERIFIED |
| 2 | Escaping | Welcome card name escaped | VERIFIED |
| 3 | Escaping | Welcome card city escaped | VERIFIED |
| 4 | Escaping | Welcome card life stage escaped | VERIFIED |
| 5 | Escaping | Welcome card DNA tag escaped | VERIFIED |
| 6 | Escaping | Greeting headline and subline inert | VERIFIED |
| 7 | Escaping | Status strip inert with string values | VERIFIED |
| 8 | Escaping | Insight cards inert (built-in text only) | VERIFIED |
| 9 | Escaping | Category name shown escaped, not dropped | VERIFIED |
| 10 | Escaping | Single quote and ampersand escaped by _esc | VERIFIED |
| 11 | Bad data | Null goal no longer crashes nudges | VERIFIED |
| 12 | Bad data | Non-list goals ignored | VERIFIED |
| 13 | Bad data | Null budget category ignored | VERIFIED |
| 14 | Bad data | Corrupt learned-modules value | VERIFIED |
| 15 | Bad data | Corrupt DNA JSON | VERIFIED |
| 16 | Bad data | Non-numeric health score | VERIFIED |
| 17 | Bad data | Missing context renders | VERIFIED |
| 18 | Bad data | Brief builder survives bad lists | VERIFIED |
| 19 | Bad data | Non-string stored name from server | TODO |
| 20 | Bad data | Negative or huge amounts in category percentage | TODO |
| 21 | Bad data | NaN goal progress text | TODO |
| 22 | Bad data | Category entry without a name prints "undefined" | VERIFIED |
| 23 | Bad data | Income zero or missing | TODO |
| 24 | Tests and browser | Behaviour tests replace source-string test | VERIFIED |
| 25 | Tests and browser | Tests fail on the old code (5 of 7) | VERIFIED |
| 26 | Tests and browser | dashboard at 375 and 1280 | VERIFIED |
| 27 | Tests and browser | diagnostics at 375 and 1280 | VERIFIED |
| 28 | Tests and browser | track-finances at 375 and 1280 | VERIFIED |
| 29 | Tests and browser | home at 375 | VERIFIED |
| 30 | Tests and browser | home at 1280 (page load timed out) | BLOCKED: disk 99% full |
| 31 | Tests and browser | Full pytest suite | BLOCKED: disk 99% full |
| 32 | Tests and browser | Light theme contrast of the cards | TODO |
| 33 | Tests and browser | 320 px width and 200% text | TODO |
| 34 | Tests and browser | Hindi strings for card headings | TODO |
| 35 | Production quality | Card body text used fixed white; now theme tokens | DONE: contrast not measured |
| 36 | Production quality | Each render call adds another context listener | VERIFIED |
| 37 | Production quality | Card colours moved to design tokens | TODO |
| 38 | Production quality | Inline onmouseover handlers removed (CSP) | TODO |
| 39 | Production quality | Nudge links keyboard focus style | TODO |
| 40 | Production quality | Emoji icons hidden from screen readers | TODO |
| 41 | Production quality | Nudge list announced once, not on every re-render | TODO |
| 42 | Production quality | Render cost with 100 goals measured | TODO |
| 43 | Same defect elsewhere | Portfolio holding names | TODO |
| 44 | Same defect elsewhere | Loan names | TODO |
| 45 | Same defect elsewhere | FD, SIP and insurance names | TODO |
| 46 | Same defect elsewhere | Subscription names | TODO |
| 47 | Same defect elsewhere | Crypto, gold and property names | TODO |
| 48 | Same defect elsewhere | Imported statement merchant names | TODO |
| 49 | Same defect elsewhere | Restored backup and vault import values | TODO |
| 50 | Same defect elsewhere | Chat panel roadmap and calendar tabs | TODO |
| 51 | Same defect elsewhere | wt-design copy of this file needs the same fix on merge | TODO |

## Hostile storage crawl, 2026-12-27
218 pages, 204 storage keys, three data shapes, on a copy of the last commit. Vault keys were left out (a planted vault record shows the lock screen). One page load failed (`html/tracker.html`, one shape).

| # | Flaw | Status |
|---|---|---|
| 52 | TradeBook trade symbol, strategy and tag name | VERIFIED |
| 53 | FD tracker record id inside `onclick` | VERIFIED |
| 54 | SIP fund name and id (SIP page and MF intelligence) | VERIFIED |
| 55 | Passive income stream id and type | VERIFIED |
| 56 | Net worth history month (two pages) | VERIFIED |
| 57 | Financial hub report: display name, category, note | VERIFIED |
| 58 | Fields shown after a click or form step: six root causes fixed | VERIFIED |
| 59 | `html/tracker.html` under the failed data shape | VERIFIED |

Items 43-51 above: the crawl found no other flaw on initial load and tab clicks.

Click-and-form crawl, 2026-12-27: forms filled and up to 45 controls clicked twice per page. After the fixes no page reported a hit; six that timed out passed on retry. Not exercised: delete, reset, export, lock and vault controls, and file uploads.
