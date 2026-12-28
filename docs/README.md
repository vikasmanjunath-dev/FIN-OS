# DOC-00 FIN-OS documentation index
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: anyone opening this repository   Answers: which document answers which question
Classification: internal
Source of truth: the code; then approved decisions; then the documents below
Current as of: f20f7c0, 2026-12-23 (plus the uncommitted Nov 22 work listed in [OPEN-ITEMS](ops/OPEN-ITEMS.md))

FIN-OS is a personal finance platform for India: a static web app, an Expo phone app, local Python backends and a small on-device model workstream (`sml/`). Check the suite with `python3 tools/docs_check.py --root docs --map docs/DOC_MAP.yml`. Regenerate the route, table and settings indexes with `python3 tools/gen_indexes.py`.

## Brief
| Field | Value |
| --- | --- |
| Type | web app, mobile app, API or service, ML |
| Stage | pilot (A-01) |
| Domain packs | A web, B mobile, C AI, E fintech (A-02) |
| Depth | Pilot (A-01) |
| Locale | English and Hindi, INR, ISO dates |
| Autonomy | decide and flag; documentation only |

## Suite
| Document | Answers | Reader |
| --- | --- | --- |
| [STATE](STATE.md) | What is true today | everyone |
| [GLOSSARY](GLOSSARY.md) | What a word or ID means | everyone |
| [DECISIONS](DECISIONS.md) | What was decided, assumed and still pending | owner |
| [PRD](requirements/PRD.md), [BRD](requirements/BRD.md), [MRD](requirements/MRD.md), [CRD](requirements/CRD.md) | Why and for whom | owner |
| [FRD](requirements/FRD.md), [NFRD](requirements/NFRD.md), [TRD](requirements/TRD.md), [DRD](requirements/DRD.md), [ARD](requirements/ARD.md), [SOP](requirements/SOP.md) | What the system must do | builder, tester |
| [ARCHITECTURE](architecture/ARCHITECTURE.md), [API reference](architecture/API_REFERENCE.md), [DATABASE](architecture/DATABASE.md) | How it is built | builder |
| [Routes](architecture/ROUTES.md), [Tables](architecture/TABLES.md), [Environment switches](ops/ENV_SWITCHES.md) | What exists in code | builder |
| [Exposure record](security/EXPOSURE_2026-12.md), [Key audit](security/KEY_AUDIT.md), [CSP inline code](security/CSP_INLINE.md), [Beta and rollback](quality/BETA_AND_ROLLBACK.md) | Records kept by the release work | owner, builder |
| [Code map](architecture/CODE_MAP.md) | Where each product area lives | builder |
| [New features](features/NEW_FEATURES.md) | What was added, where, and its limits | user |
| [Storage keys](architecture/DATA_DICTIONARY.md) | Who writes and reads each `finos_*` key | builder |
| [Other routes](architecture/API_ROUTES_DETAIL.md) | Routes the API reference lacks | builder |
| [Test strategy](quality/TEST_STRATEGY.md), [Traceability and risks](quality/TRACEABILITY.md) | What is tested and what is not proven | tester |
| [Claims register](quality/NOT_MEASURED.md) | What may be said publicly | owner |
| [Ship readiness](quality/SHIP_READINESS.md), [Review checklist](quality/REVIEW_CHECKLIST.md) | What blocks a release | owner |
| [Data, privacy and security](security/DATA_PRIVACY_SECURITY.md), [Threat model](security/THREAT_MODEL.md) | What is at risk | security reviewer |
| [Licence register](LICENCES.md) | What we depend on | owner |
| [Release and demo](ops/RELEASE_DEMO.md), [Release runbook](ops/RELEASE_RUNBOOK.md), [Deployment](ops/DEPLOYMENT.md), [Setup](ops/SETUP.md) | How to run and ship | builder |
| [Pending](ops/PENDING.md), [Open items](ops/OPEN-ITEMS.md) | What is left | owner |
| [Mobile](mobile/MOBILE_APP.md), [Reels](reels/README.md), [RAG](rag/RAG_SYSTEM.md), [SML](../sml/README.md), [CHANGELOG](../CHANGELOG.md) | Area detail | builder |

Historical records, not maintained: `agent-notes/`, `audit/`, `archive/`, `review/`, `voice/`.

## Read first, by role
| If you are | Read first | Then |
| --- | --- | --- |
| Owner | STATE | Ship readiness, DECISIONS |
| Builder | ARCHITECTURE | SETUP, Test strategy |
| Reviewer | Threat model | Claims register |

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First suite index |
