# DOC-13 Claims register
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: anyone writing public text   Answers: what may be said
Classification: internal
Source of truth: test runs and `sml/TRACKER.md`
Current as of: f3ed1e1c, 2026-12-25 (rows about changed code re-read)

| ID | Claim | State | Number, set and limits | What unlocks it |
| --- | --- | --- | --- | --- |
| CL-01 | The router catches risky messages | May say, internally | 347/351 recall, 4.85% false alarm, sealed test_v8 (846 rows, model-written), 2026-11; lower bound 0.974 is under the 0.98 gate (`sml/TRACKER.md`) | real user messages |
| CL-02 | Retrieval finds the right page | May say, internally | 95/112 public and 38/41 personalised, `sml/TRACKER.md`, 2026-10; agent-written questions | human-reviewed set |
| CL-03 | "India's most complete personal finance platform" | Retired | removed from the root README, checked 2026-12-25 | n/a |
| CL-04 | Private, on-device | Must not say yet as a blanket claim | cloud chat, TTS, market data and sync send data out (`FLOWS`) | scope the sentence to named features (done for the README, download, privacy, export and import wording 2026-12-24) |
| CL-05 | Secure | Must not say yet | two open P0 exposures | close them and review |
| CL-06 | Works on all phones | Must not say yet | no device results | [checklist](../mobile/DEVICE_TEST_CHECKLIST.md) |
| CL-07 | Fast | Must not say yet | only the page budget test `tests/test_perf_budget.py` | measured timings on named hardware |
| CL-08 | Hindi support | May say "partly, unreviewed" | no fluent review | review |

Banned until evidence exists: accurate, fast, secure, private, unbiased, production-ready, compliant.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First register |
| 1.2 | 2026-12-25 | documentation engineer | Rechecked against f3ed1e1c |
