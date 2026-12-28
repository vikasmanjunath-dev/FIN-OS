# DOC-02 Decisions, assumptions and open questions
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: owner, builder   Answers: what was chosen and what waits
Classification: internal
Source of truth: owner instructions, `sml/TRACKER.md`, `ops/OPEN-ITEMS.md`, git history
Current as of: f3ed1e1c, 2026-12-25 (rows about changed code re-read)

Next free number: decision 7, assumption 3, open question 1.

## Decided
| ID | Decision | Date | Decided by | Why | Reversible |
| --- | --- | --- | --- | --- | --- |
| D-01 | Router default 0.5.1 at the note level, threshold 0.30 (`sml/runtime/router_predict.py:18`) | 2026-11-08, threshold 2026-11-09 | founder | recall 347/351, false alarm 4.85% on sealed test_v8 | yes, change `DEFAULT_VERSION` |
| D-02 | bge-m3 is the retrieval embedding model (TRACKER B22) | 2026-10-26 | [UNKNOWN: who approved -> owner] | Hindi/Hinglish draft recall@5 0.425 to 0.900 | yes, unset two env vars |
| D-03 | Phone store build is offline-only; backend hosting parked | 2026-11-22 | owner | [OPEN-ITEMS](ops/OPEN-ITEMS.md) | yes |
| D-04 | All SML work lives under `sml/`; browser code only in `js/sml/` | 2026-10-25 | owner | pages load `/js/sml/*.js` | yes |
| D-05 | Backends live under `services/`, docs are grouped by folder | 2026-11-20 | owner | restructure commit `18c386e` | costly |
| D-06 | Default chat model `google/gemini-2.5-flash-lite` (`api/chat.js:8`) | 2026-11-22 | [UNKNOWN -> owner] | commit `40b8872` | yes |

## Pending (the owner decides)
| ID | Decision needed | Recommendation | Evidence | Cost of waiting | Blocks |
| --- | --- | --- | --- | --- | --- |
| P1 | Replace the voice TLS key; decide whether the repository stays public; publish only the public files | Yes, now | [Threat model](security/THREAT_MODEL.md) TH-01, TH-02 | the key and internal notes stay public | release |
| P2 | Apply the Supabase SQL or confirm the project is retired | Apply or retire | PENDING U1 | accounts stay unusable or exposed | sign-in |
| P3 | Deploy and try the new voice sign-in check | Try with a real account | `voiceagent/security_policy.py` | unproven fix | multi-user use |
| P4 | Operator name, grievance officer, legal review of privacy and terms | Before public launch | PENDING U2, U7 | launch blocked | stores |
| P5 | Add a shared quota for `api/chat.js` (sign-in is now required in code) | Firewall rate rule and a monthly spend cap | planning T-202 | credit can be drained | cost |

## Assumptions
| ID | Assumption | Reason | Check by |
| --- | --- | --- | --- |
| A-01 | Depth is Pilot | The site and a sideload APK are public; no usage data exists | owner |
| A-02 | Packs A, B, C, E apply | web, mobile, ML and personal-finance code | owner |

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First log, back-filled from trackers and code |
| 1.2 | 2026-12-25 | documentation engineer | Rechecked against f3ed1e1c |
| 1.3 | 2026-12-27 | documentation engineer | P1 updated after the live probe |
