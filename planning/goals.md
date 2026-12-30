# FIN-OS goals
As of 2026-12-23. Owns WHY + success. Tags: [F]act [A]ssumption [R]isk. IDs resolve in `blueprint.md` / `plan.md` / `tracker.md`.

**Vision:** every earning Indian sees their real money position and takes the next right action each week.

**Problem:** money data scattered; generic advice; costly errors (mis-sold insurance, F&O, missed tax deductions) [A, A-101]. FIN-OS has broad features but [F] verdict "Not ready": 2 P0 exposures, no device results, no usage data (`docs/quality/SHIP_READINESS.md`).

## Personas (detail: `docs/requirements/PRD.md` §3)
| ID | Who | Job to be done | Activation moment |
|---|---|---|---|
| U-A **(wedge)** | Builder 18–40 | "Where does money leak; what do I fix first?" | Money Score + 1 ranked move done |
| U-B | Pre-retiree 40–55 | "Am I on track?" | retirement odds + 1 goal saved |
| U-C | First job 18–24 | "Don't get mis-sold" | 1 calculator → saved plan |

## Positioning
| Alternative | Gap we use |
|---|---|
| Spreadsheet / nothing | no next action |
| Broker and tracker apps | investments only; upsell |
| SMS-reading expense apps | asks SMS access; we import statements, on device [F] |

Wedge: **on-device Money Score → ranked next move**, EN/Hindi, no SMS access. Breadth (88 calculators) is acquisition, not the pitch.

## North Star
**WAMA** = distinct consenting users with ≥1 money action in ISO week. Money action = log/import transaction, set budget/goal, save plan, complete a Money Score move. Page views, chat turns excluded.
Inputs: activation % (action in first session) · actions per WAMA · W4 retention.

## OKRs
| KR | Baseline → target | Date | Source |
|---|---|---|---|
| **O1 Safe to share** ||||
| KR1.1 non-site files reachable publicly | 0 exposed [F 2026-12-29, probe fixed] → stay 0 | 2027-01-06 (D-109) | `scripts/probe_exposure.sh` |
| KR1.2 user tables passing anon-read probe | [F] 0 verified; `profiles` leaked 13 rows 12-23, host now NXDOMAIN → 6/6 | 2027-01-06 | `scripts/probe_rls.py` |
| KR1.3 open TH-01/02/03/07 | 4 → 0 | 2027-01-27 | `docs/security/THREAT_MODEL.md` |
| **O2 Works for real people** ||||
| KR2.1 sign-in + sync, web and phone | unverified → pass | 2027-01-13 | device checklist |
| KR2.2 physical devices passing checklist | 0 → 2 (low-end Android, iPhone Safari) | 2027-02-03 | `docs/mobile/DEVICE_TEST_CHECKLIST.md` |
| KR2.3 beta users | 0 → 20 | 2027-02-10 | consented counter |
| **O3 Money actions** ||||
| KR3.1 WAMA measurable | no → yes | 2027-01-13 | `scripts/wama.sql` |
| KR3.2 activation | unknown → ≥40% | 2027-02-17 | same |
| KR3.3 WAMA | 0 → 25 at launch → 100 [A] | 02-17 → 03-31 | same |
| KR3.4 W4 retention | unknown → ≥25% [A] | 2027-03-31 | same |

WAMA counts opt-ins only: a floor, not total use.

## Guardrails
| Metric | Limit |
|---|---|
| Cross-user data leaks | 0 |
| Money figures or PII sent without consent | 0 |
| Known wrong tax figure live >72 h after report | 0 |
| Run cost | ≤ ₹2,000/month [A] |
| Founder load | ≤ 10 h/week [F] |

## Scope (MoSCoW) to 2027-02-17
- **Must:** close exposures + RLS; verified sign-in/sync; WAMA counter; chat quota; operator + grievance details; 2-device test; rollback rehearsal.
- **Should:** first-session action path; CI runs all suites; Hindi + compliance review; backup/restore drill.
- **Could:** phone bundle trim; recorded voice; more reels.
- **Won't (non-goals):** Play/App Store launch; hosted Python backends (D-03); live Account Aggregator; trade execution or money movement; personalised investment advice; SML active guard (shadow only); new calculators/trackers (**feature freeze**, D-103); paid tiers.

## Kill / pivot criteria
| ID | Trigger | Action |
|---|---|---|
| K-1 | KR1.1 or KR1.2 unmet 2027-01-13 | stop all other work |
| K-2 | TH-01/02/03 open 2027-02-17 | no launch |
| K-3 | <10 beta users 2027-02-10 | slip 2 weeks; fix recruiting |
| K-4 | 2027-03-31: WAMA <30 or W4 <10% | stop features; 10 user interviews; narrow to 1 wedge or park |
| K-5 | activation <20% after 50 users | redesign first session before acquisition |

## Upside (test after launch)
10x: WhatsApp-shareable Money Score card as the only acquisition loop. Cheapest test: share card already exists [F]; measure shares per activated user; continue if ≥0.15.
