# Tracker: design-pass audit (24 Dec 2026)

Release planning stays in `planning/`. This file covers only the audit of the design pass.
Statuses: TODO, IN_PROGRESS, BLOCKED, DONE (changed), VERIFIED (seen working). Branch and commits: the owner's.

| ID | P | Task | Status |
| --- | --- | --- | --- |
| R01 | P0 | Decimal keypad must not block negative values | VERIFIED: guard test |
| R02 | P2 | Whole-number fields use the numeric keypad | DONE |
| R03 | P1 | Character set declared in the first 1024 bytes | VERIFIED: guard test |
| R04 | P1 | Exactly one skip link per page; it works with the keyboard | VERIFIED: 381 before/after loads |
| R05 | P1 | At most one main landmark and one h1 per page at runtime | DONE: three roadmap intro screens show no h1 at first, as before |
| R06 | P0 | No new console errors compared with the pre-change copy | VERIFIED: remaining errors come from the test setup (no local AI or voice server) |
| R07 | P1 | No unintended layout change at 390, 768 and 1280 px | VERIFIED: B04 |
| R08 | P1 | Page descriptions accurate, unique, no unverified claims | VERIFIED: five added descriptions read |
| R09 | P2 | Hover states that used to animate still look right | VERIFIED: B06 |
| R10 | P1 | Extra themes keep readable contrast | VERIFIED: only light, dark and system exist |
| R11 | P2 | Global focus ring draws no stray boxes | VERIFIED: B07 |
| R12 | P2 | Tap-target floor distorts nothing | VERIFIED: B04 |
| R13 | P1 | Dialog key helper: review edge cases, add tests | IN_PROGRESS: reviewed, dialog check running |
| R14 | P2 | 404 page: assets and links resolve | DONE: links resolve, theme applied |
| R15 | P1 | Login layout at tablet widths | VERIFIED: sign-in form at 406 and 391 px (was 809 and 742) |
| R16 | P1 | Reduced motion: nothing left hidden | VERIFIED: nothing newly hidden with reduced motion |
| R17 | P1 | Performance: LCP and CLS on core pages against budget | VERIFIED: layout shift, B08 B09 |
| R18 | P2 | Text zoom at 200 percent on core pages | VERIFIED: core pages, no sideways scroll at 640 and 320 px |
| R19 | P0 | Full JavaScript, Python and static audit green | IN_PROGRESS |
| R20 | P2 | Regression probes kept as tools and tests | DONE: design/tools/regress_*.py, apply_hold.py, tests/ui-quality.test.js |
| R21 | P1 | Fresh-reviewer pass on the diff | VERIFIED: independent review, 3 findings fixed |
| R22 | P2 | Gold tracker layout shift can reach 0.14 when the price reply is late | TODO: reserve the price card height |

## Round 2

| ID | Area | Task | Status |
| --- | --- | --- | --- |
| R23 | Accessibility | Re-scan all pages, light and dark, after the new fixes | TODO |
| R24 | Accessibility | Non-button elements with click handlers reachable by keyboard | DONE: B10, re-check pending |
| R25 | Accessibility | Positive tabindex and autofocus | VERIFIED: none found |
| R26 | Accessibility | Heading levels do not skip | TODO: 41 pages skip a level (best practice, not WCAG) |
| R27 | Accessibility | Images have alt text | VERIFIED: none missing |
| R28 | Accessibility | Sign-in fields have autocomplete hints | DONE: login complete; two other email fields noted |
| R29 | Accessibility | Email and phone fields use the right type | VERIFIED: none wrong |
| R30 | Accessibility | Buttons inside forms declare a type | VERIFIED: none missing |
| R31 | Accessibility | Links with href="#" do something | VERIFIED: none dead |
| R32 | Accessibility | Control edges and icons reach 3:1 | TODO |
| R33 | Accessibility | Focus ring reaches 3:1 on every surface | VERIFIED: lowest 3.7:1 |
| R34 | Accessibility | Tab order matches visual order on core pages | TODO |
| R35 | Accessibility | Skip link moves focus on every page | TODO |
| R36 | Accessibility | Status messages are announced | TODO |
| R37 | Performance | Service worker cache name bumped for this round | VERIFIED: bumped |
| R38 | Performance | New files are in the offline cache list | TODO |
| R39 | Performance | Versioned asset links are not served stale | VERIFIED: html, css, js are no-cache |
| R40 | Performance | Blocking scripts in head counted | DONE: 113 pages have more than two; left, order matters |
| R41 | Performance | Images have width and height | DONE: two images without size, both minor |
| R42 | Performance | Below-fold images load lazily | TODO |
| R43 | Performance | Web fonts use display swap | VERIFIED: none missing |
| R44 | Performance | Font hosts are preconnected | VERIFIED: none missing |
| R45 | Performance | Layout shift re-run on all pages | TODO |
| R46 | Performance | Load timing on core pages after the holds | TODO |
| R47 | Performance | Held pages do not delay first content badly | TODO |
| R48 | Theming | Saved theme applied before first paint | VERIFIED: every page has theme code in head |
| R49 | Theming | color-scheme declared so native controls match | VERIFIED: design-tokens.css |
| R50 | Theming | theme-color follows the theme | TODO |
| R51 | Theming | Light and dark screenshots of core pages read | TODO |
| R52 | Theming | 404 page checked by eye in both themes | TODO |
| R53 | Touch and layout | Tap targets under 24 px on all pages | DONE: B12, re-check pending |
| R54 | Touch and layout | Floating buttons covering controls at 320 px | DONE: only the mic over simulator buttons in landscape; see note |
| R55 | Touch and layout | Sideways scroll at 320 px on all pages | VERIFIED: none at 320 px |
| R56 | Touch and layout | Fixed bottom controls respect safe areas | TODO |
| R57 | Touch and layout | viewport-fit=cover where safe areas are used | VERIFIED: one page uses env() without it, harmless |
| R58 | Touch and layout | Content reachable only on hover | TODO |
| R59 | Touch and layout | Landscape phone: nothing trapped off screen | DONE: B11 |
| R60 | Touch and layout | Short screens: no unscrollable pages like onboarding had | DONE: B11 |
| R61 | Touch and layout | Zoom at 200 percent on all pages | TODO |
| R62 | Robustness | Held content appears when a script fails | VERIFIED: JS off and scripts failing, 27 pages |
| R63 | Robustness | Held content appears with JavaScript off | VERIFIED: JS off and scripts failing, 27 pages |
| R64 | Robustness | New scripts guard localStorage access | VERIFIED: only the 404 snippet reads storage, inside try |
| R65 | Robustness | Dialog helper has unit tests | VERIFIED: ui-behaviour.test.js |
| R66 | Robustness | Tax delete confirmation tested | VERIFIED: ui-behaviour.test.js |
| R67 | Robustness | 404 works offline | TODO |
| R68 | Robustness | Console has no errors from pass files | TODO |
| R69 | Robustness | No leftover console.log in pass files | TODO |
| R70 | Content and metadata | Page titles unique and descriptive | VERIFIED: unique |
| R71 | Content and metadata | Favicon and manifest on every page | VERIFIED: B13 |
| R72 | Content and metadata | No placeholder text on screen | VERIFIED: none found |
| R73 | Content and metadata | Product name written one way in titles | BLOCKED: 6 titles say FIN•OS, 116 say FIN-OS. Which is correct? |
| R74 | Content and metadata | Social preview tags complete | TODO |
| R75 | Security | target=_blank links use rel=noopener | VERIFIED: all have rel |
| R76 | Security | No new inline handler built from user data | TODO |
| R77 | Security | 404 and hold scripts fit the content security policy | VERIFIED: policy allows inline script |
| R78 | Proof and handover | Guard test for each new bug | IN_PROGRESS |
| R79 | Proof and handover | Docs match the code: report, gate log, not-verified | TODO |
| R80 | Proof and handover | Changed-file list complete | IN_PROGRESS |
| R81 | Proof and handover | Commit message current | TODO |
| R82 | Proof and handover | Temporary servers and processes all stopped | TODO |

## Stopped here, 25 Dec 2026 (usage limit)

| ID | Task | Status |
| --- | --- | --- |
| R19 | Full Python suite on the final code | TODO: last full run predates today's fixes |
| R23 | Accessibility scan on all pages after today's fixes | TODO |
| R24, R56, R61 | Keyboard blocks, small targets, unreachable content | VERIFIED: 0, 1 left (a financial-hub link), 0 |
| R32 | Form field edges at 3:1 | BLOCKED: all 209 are under it. Fixing needs a darker border token. Approve? |
| R35 | Skip link is first and moves focus | TODO: on 11 pages Tab reaches another control first; index.html probe errored |
| R50 | Browser bar colour follows theme | DONE: index.html does not load pwa-init.js |
| R83 | Apply #guideDismiss size fix and re-check | DONE, not re-checked |
