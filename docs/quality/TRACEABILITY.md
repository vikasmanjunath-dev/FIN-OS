# DOC-15 Traceability and risks
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: tester   Answers: what proves each requirement group
Classification: internal
Source of truth: [FRD](../requirements/FRD.md), code, tests
Current as of: f20f7c0, 2026-12-23

Traced at requirement-group level only. Fit criteria were not checked one by one, so no row is Verified. "Unit-tested" means a test file exists for part of the group.

| Requirement | Code | Tests | State | Not yet proven |
| --- | --- | --- | --- | --- |
| FR-01 Authentication | `js/auth.js`, `js/guard.js` | [UNKNOWN: no direct test found -> builder] | Built | a live sign-in (project unreachable) |
| FR-02 Onboarding | `html/onboarding.html` | smoke only | Built | behaviour |
| FR-03 Dashboard | `html/dashboard.html` | smoke only | Built | each KPI |
| FR-04 Calculators | `calculators/` | `tests/` math tests, `mobile/__tests__/webCalc.parity.test.mts` | Partly unit-tested | all 90 pages |
| FR-05 Voice agent | `voiceagent/`, `js/finos-widget.js` | `tests/test_security_voiceagent.py` | Built | end to end |
| FR-06 Alert engine | `services/alerts/` | `tests/test_rules.py`, `tests/test_security_alerts.py` | Unit-tested | live database |
| FR-07 Health score | `services/alerts/health_score.py` | `tests/test_health_score.py`, `tests/test_health_income.py` | Unit-tested | live data |
| FR-08 UI system | `css/`, `js/ui.js` | `tests/test_a11y.py`, `tests/test_mobile_layout.py` | Partly unit-tested | visual review |
| FR-09 Education | `html/` | smoke only | Built | content accuracy |
| FR-10 Portfolio analyser | `Porfolio Analyser/` | [UNKNOWN -> builder] | Built | numbers |

```mermaid
flowchart LR
  FR07[FR-07] --> c[health_score.py] --> t[test_health_score] --> g[[Live data not proven]]
```
The reading: a passing unit test is the end of most chains; nothing reaches a live run.

## Risk register
| ID | Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- |
| R-01 | Exposed files are used | H | M | TH-01, TH-02 | owner |
| R-02 | Accounts unusable (dead Supabase project) | H | H | new project, run SQL | owner |
| R-03 | Wrong tax figure shown | M | H | CA review | owner |
| R-04 | Repository files offloaded to iCloud make git and tests stall | H | M | keep the folder downloaded or move it out of Desktop sync | owner |

## Orphans
Reels, mobile, SML and RAG have their own documents but no FR entry in the FRD.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First matrix |
