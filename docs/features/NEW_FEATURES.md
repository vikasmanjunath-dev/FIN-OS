# DOC-24 New features: what, where, limits
Version: 1.0   Date: 2026-12-27   Status: DRAFT
Owner: documentation   Reader: user   Answers: what is new, where it is and what it does not do
Classification: internal
Source of truth: the build logs `planning/agents/LOG-A4.md` and the code
Current as of: working tree, 2026-12-27; not committed, not deployed

These are built and were tested by the building session. They are not on the live site. Feature IDs are from `planning/FEATURES-101.md`.

## Money
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Carry unused budget into next month | Budget, opt in per category | Off until you turn it on; worked out from history | `F-001` |
| Split one bill across categories | Budget, the expense list | - | `F-002` |
| "Always file this merchant here" | Change a category in the expense list | Rules apply on the next import; you can delete them | `F-003` |
| Undo recent changes | Budget | Last 10 ledger changes only | `F-004` |
| Safe amount to spend per day | Each category with a limit | - | `F-005` |
| Whether each goal is on track | Goal cards | - | `F-006` |
| Cost of starting a goal 6 months late | Life goals | Uses the return you assumed | `F-007` |
| What moved your Money Score | Money Score | Compares with last month end | `F-008` |
| Budget preview from average income | Budget | Preview only; 3 or 6 months | `F-009` |
| Monthly set-aside for yearly bills | Subscription tracker | - | `F-010` |

## Calculators
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Copy a link to your numbers | Calculators with the explainer panel | 76 calculators; 15 pages are not covered | `F-011` |
| Save and compare 3 sets of numbers | Calculators | Kept on this device | `F-012` |
| Print a result | Calculators | - | `F-013` |
| Download the yearly schedule as CSV | SIP and EMI | PPF not covered | `F-014` |
| Lakh and crore shown in words | Under rupee boxes | - | `F-015` |
| Low, middle and high range | SIP | Simulated, not a forecast; goal and retirement pages not covered | `F-016` |
| Show results in today's rupees | SIP | - | `F-017` |
| Deduction where the old regime catches up | Old vs new calculator | - | `F-018` |

## Tax and trackers
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Advance tax amounts and dates | Tax page and calendar | From your estimate | `F-019` |
| Deposit maturity warnings and calendar file | FD tracker, calendar | 30 and 7 days before | `F-021` |
| Maturity by month | FD tracker | - | `F-022` |
| Deposit-by-the-5th note | PPF tracker | The rate is yours to edit | `F-023` |
| Editable EPF rate | EPF tracker | - | `F-024` |
| Gold price date and staleness warning | Gold tracker | Warns after 7 days | `F-026` |
| Mark missed or paused SIP months | SIP tracker | Last 24 months | `F-028` |
| Subscription price rises flagged | Subscription tracker | - | `F-029` |

## Investing
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Warning on a concentrated holding | Portfolio page | Over 25%; index funds left out | `F-031` |
| Dividend log with yearly totals | Passive income page | - | `F-037` |
| Financial-year trading summary (CSV) | TradeBook | Check it before filing | `F-050` |

## TradeJournal

TradeJournal already has tags, charges, a daily loss limit, a heatmap, position size, drawdown, weekly review and expectancy (`F-041` to `F-049`). Checked on screen for presence only on 2026-12-27; behaviour not tested.

## Arya
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Copy a reply | Arya panel | - | `F-052` |
| Stop a reply and keep the partial text | Arya panel | Checked with a stand-in model | `F-053` |

## Records and planning

Lent and Borrowed (`html/lent.html`) and Next 30 Days (`html/next-30-days.html`) are described in [RECORDS_AND_NEXT30](RECORDS_AND_NEXT30.md).

## Privacy
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Backup reminder | After 60 days | Only if you have backed up once | `F-066` |
| History of your consent choices | Privacy page | - | `F-067` |
| Hide amounts | Settings | Charts and input boxes are not hidden | `F-072` |

## Offline
| Feature | Where | Limits | ID |
| --- | --- | --- | --- |
| Saved tools listed when offline | Offline page | - | `F-092` |

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-27 | documentation engineer | First guide |
