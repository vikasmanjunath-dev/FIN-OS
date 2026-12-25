# DOC-01 Glossary
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: everyone   Answers: what a term means
Classification: internal
Source of truth: the code
Current as of: f20f7c0, 2026-12-23

| Term | Meaning |
| --- | --- |
| Arya | The assistant persona; `services/arya-ai/` and `js/arya-sidebar-panel.js` |
| PULSE | A tab of insight widgets in the Arya panel |
| SML | Small on-device or local model workstream in `sml/` |
| Router | The SML intent classifier served by `POST /api/route`, shadow mode |
| RAG | Retrieval-augmented answering; `services/rag-engine/` |
| Reels | Short animated money lessons (phone tab and `html/reels.html`) |
| FLOWS | The registry of outside hosts in `js/finos-privacy.js` |
| RLS | Row-level security in Supabase (Postgres) |
| Built, Partly, Not done, Unit-tested, Seen working, Verified | Status words; only Verified means tested, reviewed and seen working |
| NOT VERIFIED, NOT MEASURED, PROPOSED, PROVISIONAL, Withdrawn | No proof; no number; not approved; placeholder; dropped |
| A-nn, D-nn, OQ-nn | Assumption, decision, open question ([DECISIONS](DECISIONS.md)) |
| R-nn, TH-nn, CL-nn, F-nn | Risk, threat, claim, finding |
| FR-nn | Functional requirement ([FRD](requirements/FRD.md)) |

Other documents reuse the letters A, D, E and F as local row numbers (for example `sml/TRACKER.md` and `OPEN-ITEMS.md`). Those are not the IDs above.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First version |
