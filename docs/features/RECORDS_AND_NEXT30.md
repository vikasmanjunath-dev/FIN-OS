# Lent and Borrowed, Next 30 Days

| Page | Logic | Stores |
|---|---|---|
| `html/lent.html` | `js/finos-lending.js` | `finos_lending` |
| `html/next-30-days.html` | `js/finos-cash30.js` | nothing of its own; reads subscriptions, policies, deposits, lending, income, loan EMIs |

- Next 30 days lists only dated money. Everyday spending is not included, and lent entries without a date are counted but not listed.
- Salary and EMI days are typed on the page (1 to 31; past a month's end means its last day).
- "Copy reminder" only copies text. Nothing is sent.
- Dated lending appears in in-app reminders, without the figure while "hide amounts" is on.

Tests: `tests/lending.test.js`, `tests/cash30.test.js`, `tests/reminders.test.js`, `tests/test_a2_pages_ui.py`.
