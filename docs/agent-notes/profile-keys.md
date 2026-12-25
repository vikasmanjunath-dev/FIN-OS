# Profile keys with unverified units: what the code shows (Nov 22 2026, from a search of `js/`, `html/`, `mobile/lib`, `mobile/app`)

Nothing is aliased or merged. This records who writes and reads each key so a later change can be made safely.

| Key | Writers found | Readers | Finding |
|---|---|---|---|
| `finos_income` | `js/profile.js:154` (profile `<select>`) | about 28 refs (insurance hub, roadmap, `finos-context.js`, `finos-facts.js`) | A **bucket label** (`0-25k`, `25k-1L`, `1L-2.5L`, `2.5L+`), not a number. The select has no blank option, so saving untouched stores `0-25k`: that may not be the person's real choice. Treated as `bucket_midpoint` precision. |
| `finos_monthly_income` | `html/budget-forecast.html:570` (only when none recorded yet), phone `moneyScoreStorage.ts`, `salaryStorage.ts` | about 46 refs | **Rupees per month, exact.** Beats `finos_income`. Values above 1e8 are ignored as typos (`finos-facts.js`, and now `finos-context.js`). |
| `finos_monthly_expense` | phone only (`moneyScoreStorage.ts:122`, `windfallStorage.ts:6`) | `finos-context.js:465`, dashboard, `arya-sidebar-panel.js:1495` | Rupees per month, written by the **phone**; the website never writes it. |
| `finos_monthly_expenses` (plural) | **none found** | `arya-life-events.js:38`, `arya-sidebar-panel.js` (4 places) | A **dead key**: readers only, each with a fallback (`finos_expense_total`, `finos_expenses`). It will be empty unless something outside the searched code writes it. Not "this month so far" as once suspected: nothing writes a month-to-date value under it. |
| `finos_age` | phone only (`mobile/lib/lifeGoalsStorage.ts` KEYS list, synced) | `html/life-goals-planner.html:711`, `insurance-hub.html` (about 37 refs) | **Years.** The website has no writer: a web-only user has no age, so every reader falls back or shows a gap. `finos_profile` holds a life-phase band, not an age. |

Follow-ups (not done): a web field that writes `finos_age` (the Life goals planner reads it with `knownAge`); one of `finos_monthly_expense` or `_expenses` to be retired once the readers use `FinosFacts` expenses (from `finos_transactions`).
