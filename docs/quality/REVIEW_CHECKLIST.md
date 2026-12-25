# DOC-14 Review checklist for sensitive changes
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: builder, owner   Answers: which changes need two checks
Classification: internal
Source of truth: git diff
Current as of: f20f7c0, 2026-12-23

The builder ticks after a fresh review. The owner ticks after reading the diff.

| Change | Why sensitive | Builder | Owner |
| --- | --- | --- | --- |
| Tax figures (`js/finos-taxcore.js`, `html/tax.html`) | money decisions; CA note pending | [ ] | [ ] |
| `supabase/*.sql` | access control and deletion | [ ] | [ ] |
| `api/chat.js`, `services/*/auth*` | spend and identity | [ ] | [ ] |
| Privacy, terms, consent wording | legal | [ ] | [ ] |
| Router version or threshold | user-facing advice | [ ] | [ ] |
| Uncommitted Nov 22 work ([OPEN-ITEMS](../ops/OPEN-ITEMS.md) section C) | touches tax and profile | [ ] | [ ] |

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First checklist |
