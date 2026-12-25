# UI audit, 23 Dec 2026

Severity: S1 excludes people or risks data, S2 slows a main task, S3 polish.
Evidence: `design/evidence/`. MEASURED = a script run; OBSERVED = read in source.

## Top ten

| # | Sev | Problem | Evidence | State |
| --- | --- | --- | --- | --- |
| 0 | S1 | Landing page hidden for about 2 s on first visit: `.intro { display: none }` also matched `<html class="intro">`, so the intro never showed | MEASURED first paint 2268 ms, then 96 ms | Fixed |
| 0b | S2 | Login on phones: sign-in below the fold, orb over the headline, 6 px overflow at 320, a menu button that opened nothing | MEASURED | Fixed |
| 1 | S1 | Focus ring removed by `outline: none` (20 stylesheet rules, more inline) | MEASURED token lint | Covered by one rule in `base.css` and `login.html` |
| 2 | S1 | Light-theme text below 4.5:1 (success 3.30, info 4.10, white on accent 3.71) | MEASURED | Fixed with addendum colours |
| 3 | S1 | Controls with no accessible name (buttons, links, selects, fields) | MEASURED axe | Fixed where axe found them |
| 4 | S1 | Removing a tax position deleted saved data with no confirmation | OBSERVED `js/finos-tax-harvest.js` | Fixed |
| 5 | S2 | Floating BACK button covered bottom tabs on phones (40 pages) | MEASURED geometry | Fixed |
| 6 | S2 | Dialogs without Escape or focus return (3 pages) | MEASURED | Fixed (the first-run simulator tour has no Escape by design) |
| 7 | S2 | No 404 page | OBSERVED | Added `404.html` |
| 8 | S3 | Share and search metadata missing on most pages | MEASURED | Added |
| 9 | S3 | Heavy decoration: 691 gradients, 243 glows, 206 blur layers | MEASURED `patterns.json` | Open, needs your design direction (T38) |
| 10 | S3 | 5079 raw colour literals and 21 breakpoints outside the tokens | MEASURED token lint | Open |

## First-screen review of core pages (390 px, by eye)

| Page | Purpose clear | Main action | Note |
| --- | --- | --- | --- |
| Landing | yes | Enter FIN-OS | one clear action |
| Login | yes | Sign In | fixed above |
| Onboarding | yes | pick one, Continue | a tax-deadline reminder pops over step 1; it should wait until onboarding ends |
| Home | partly | unclear | "Get my score", "Add insurance", "Build My DNA" and the learning cards compete |
| Dashboard | partly | unclear | empty figures first; the action items sit below them |
| Command Hub | yes | Generate 12-Month Forecast | one clear action |

Choosing the single primary action on Home and Dashboard is a product decision; nothing was changed.

## Other open items

- The app ignores the system light or dark preference: without a saved choice it is always dark. OBSERVED. Changing it alters what every visitor sees, so it is your call.
- The home and dashboard pages say "No health insurance detected" when nothing has been entered. "Not added yet" would be accurate. OBSERVED, copy not changed.

- A text search found no mention of assumptions or a rate or tax-year date on home-loan, sip-stepup, windfall, life-cover, emergency-fund, debt-optimizer, scenarios and money-score (script files matched by name only, so NOT VERIFIED by eye). Adding the wording is financial copy: your approval needed.

- Navigation has 9 top items (target 6). Proposal: fold Diagnostics into Mindset, News into Markets, Dashboard into Home. Not changed: it moves pages your users know.
- Emoji serve as icons in headings and tabs, often with no space before the label (for example the Net Worth tabs).

- Copy: 44 lines use words such as "God Mode", "Quantum", "unlock". OBSERVED, not changed: this is product voice and your call.
- `html/traditional-roadmap.html:368` says fixed deposits give "Guaranteed Returns. Zero Tension." Bank deposit insurance is capped, so this overstates safety. Not changed: financial claims are yours to approve.
- 119 uses of `Math.random()` in scripts. NOT VERIFIED whether any of them is shown to users as real market data.
