# FIN-OS plan
As of 2026-12-23. Owns order + dates. Task status: `tracker.md`. SML research plan stays in `sml/PLAN.md` (off the critical path).

## Milestones
| M | Window | Goal (tasks) | Exit criteria | Founder h P50/P90 | Agent h | Risks | Demo |
|---|---|---|---|---|---|---|---|
| M0 Stop exposure | 12-23→01-06 (D-109) | T-001..008, T-009..012 | probe all 404; key rotated; tree committed | 5.5/7 | 16 | R-001,002,009 | probe output |
| M1 Skeleton | 12-31→01-13 | T-101..107, 303, 304, T-108..117 | 6/6 RLS; sign-in+sync web+phone; 1 test action visible in WAMA query; CI full | 12.5/16 | 66 | R-010 | action → query |
| M2 Beta-ready | 01-14→01-27 | T-201..211, T-212..230 | TH-01/02/03/07 closed; chat 401 without JWT; operator details live; restore drill pass | 12/17 | 107 | R-003,006 | beta build |
| M3 Beta + harden | 01-28→02-10 | T-301, 302, 305..307, T-308..315 | 2 devices pass; 20 users; 0 open P0/P1; Hindi reviewed or labelled beta | 14/18 | 39 | R-005,007 | beta numbers |
| M4 Launch | 02-11→02-17 | T-401..403, T-404..407 | rollback rehearsed <5 min; go/no-go checklist all pass | 5/6.5 | 12 | K-2 | public link |
| M5 Learn | 02-18→03-31 | T-501, T-502..507 | K-4 decision recorded | 1/week | 1/week | R-007 | WAMA trend |

Capacity: 8 weeks × 10 h = 80 h. Founder P50 49 h, P90 64 h → 20% buffer (16 h; also covers redesign review, D-105). Agent ≈240 h to launch (added rows are agent-only; founder hours unchanged): not the constraint.
Money: hosting/DB ₹0; chat ≤ ₹2,000/month; Apple/Google accounts not needed (D-102); counsel = unbudgeted [A-105].

## Critical path
```mermaid
flowchart LR
 T003[T-003 rotate] --> M0
 T005[T-005 RLS] --> T101[T-101 sign-in] --> T103[T-103 usage table] --> T306[T-306 beta] --> T403[T-403 go/no-go]
 T205[T-205 legal, start 12-28] --> T206[T-206 publish] --> T306
 T102[T-102 actions] --> T103
 T301[T-301 devices] --> T302[T-302 fixes] --> T403
```
Longest lead: T-205 (external), T-306 (recruiting starts 01-01, not 01-28).

## Parallel lanes
| Lane | Tasks |
|---|---|
| Security (agent) | 001, 002, 004, 006, 201, 202, 204 |
| Measurement | 102→103→105/106 |
| Quality | 107, 302, 401 |
| Owner-only | 003, 005, 205, 208, 303, 304, 306 |
Never two writers on one file set; `api/chat.js`, `ci.yml`, `.vercelignore` are serial.

## Weekly founder slots
| Week of | Must do |
|---|---|
| 12-23 | T-003, T-005, T-007 |
| 12-28 | T-205 start; list beta names |
| 01-04 | T-101, T-104, T-303 |
| 01-11 | interviews (A-101), T-208, T-304 |
| 01-18 | T-205 finish, T-202 firewall |
| 01-25 | T-211 drill |
| 02-01 | T-301, T-306 |
| 02-08 | T-306 |
| 02-15 | T-402, T-403 |

## Release
Rings: preview → owner → 20 beta → public (PWA + APK). Rollback: `blueprint.md` §10; roll back on data leak, sign-in failure >10%, or wrong money figure. Comms: changelog + beta group message (owner sends); public post only after K-2 passes; claims limited to the claims register.

## Drift (2026-12-27)
- [R] M0 exit (12-30) depends on owner tasks T-003/T-005; >3 days late → ADR + re-baseline per Rules.
- [R] ≥4 sessions write this tree with nothing committed; commit is the first M0 action.

## Rules
- **Ready:** files named, check command, deps done, owner set.
- **Done:** check passes, test added for fixed defect, `tracker.md` row + changelog, docs updated if behaviour changed.
- **Change control:** milestone slip >20% (≥3 days on 2-week M) → new ADR + re-baseline here. New scope needs equal scope removed. Buffer ≥20% of P90 kept.
- If behind, cut in order: T-207, T-204, T-105 (phone counting), APK (ship web only).

## Re-baseline (2026-12-28)
- M0 exit 12-30 → 01-06 (D-109). M1 (12-31→01-13) runs alongside; release 02-17 unchanged, paid from the buffer.

## Re-baseline (2026-12-27, release 2027-02-17 unchanged)
- [F] FEATURES-101 batch landed early and sits outside M0–M5: it is scope growth. Rule "equal scope removed" → proposed cut for launch: batch 2 (F-102…125) ships after launch unless it fixes a defect. Owner may override.
- [F] Order before beta: commit (R-014) → M0 owner tasks → page weight (R-013) → full gate → T-101/103.

Open estimate 2026-12-28 [A: tracker Est column]: M0 8 h, M1 89 h, M2 118 h = 215 h (P90 +20% = 258 h). Owner actions excluded from agent throughput.
