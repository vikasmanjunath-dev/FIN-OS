# DOC-12 Ship readiness
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: owner   Answers: what blocks a wider release
Classification: internal
Source of truth: [Threat model](../security/THREAT_MODEL.md), [PENDING](../ops/PENDING.md), [OPEN-ITEMS](../ops/OPEN-ITEMS.md)
Current as of: f20f7c0, 2026-12-23

| Priority | Item | Why it blocks | Owner | Status |
| --- | --- | --- | --- | --- |
| P0 | TH-01, TH-02 public key, source and documents (T-001–T-004) | live exposure; fix is in the repository, not deployed | owner | Open: regenerate key, redeploy, run `scripts/probe_exposure.sh` |
| P0 | TH-03 Supabase RLS, or retire the project (T-005, T-006) | user data and sign-in | owner | Open |
| P1 | Legal review, operator and grievance details (T-205, T-206) | required to publish | owner | Open |
| P1 | Phone app tried on real devices (T-301) | no device result recorded | owner | Open |
| P1 | TH-07 voice identity (T-201) | spoofable | builder | Fixed in code, uncommitted; live voice sign-in not tried |
| P2 | Hindi and compliance readers | wording unreviewed | owner | Open |
| P2 | Uncommitted Nov 22 work | not in history | owner | Open |

Verdict: **Not ready** for wider release. Two P0 items are open.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First verdict |
