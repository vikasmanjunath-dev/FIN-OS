# DOC-11 Data, privacy and security
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: security or privacy reviewer   Answers: what data exists, where it goes, how it is controlled
Classification: internal
Source of truth: `js/finos-privacy.js` (FLOWS), `supabase/`, [PRIVACY](../features/PRIVACY.md)
Current as of: bef42083, 2026-12-27

Not legal advice. The privacy notice and terms are drafts that no lawyer has reviewed.

## Data inventory
| Data | Stored where | Leaves the device | Retention | Sensitivity |
| --- | --- | --- | --- | --- |
| Profile, income, expenses, goals, holdings | browser and phone storage (`finos_*` keys) | only with sign-in sync | until the user deletes | high |
| Account and synced rows | Supabase | yes | [UNKNOWN: server retention -> owner] | high |
| Chat text to cloud model | OpenRouter via `api/chat.js`, if enabled | yes | [UNKNOWN: provider retention -> owner] | high |
| Voice audio | temp file on the user's machine | TTS text goes to Microsoft Edge TTS | deleted after processing | high |
| Voice memory | `voiceagent/chroma_db/`, Supabase `agent_memories` | yes | no expiry | high |
| Feedback and usage | device; weekly action counts go to Supabase `usage_weekly` for signed-in people who consent (SQL not applied, NOT VERIFIED) | only with consent | 13 months for usage counts, by a monthly delete someone must run | low |

The full list of outside hosts and what each receives is `FLOWS`; `tests/privacy.test.js` fails when a host is missing from it.

## Data flow
See the diagram in the [threat model](THREAT_MODEL.md).

## Controls
| Control | Implemented in | Tested by | Status |
| --- | --- | --- | --- |
| Consent off by default | `js/finos-privacy.js` | `tests/privacy.test.js` | Unit-tested |
| Export and delete | `js/finos-store.js`, `js/finos-vault.js`, `supabase/delete_account.sql` | store and vault tests | Unit-tested; SQL not run |
| Backend hardening | `services/arya-ai/`, `services/alerts/` | `tests/test_security_*.py` | Unit-tested |
| Row-level security | `supabase/*.sql`, including `other_tables_rls.sql` | SQL parse only | Not applied |

## Residual risks
The open rows of the [threat model](THREAT_MODEL.md). Nobody has formally accepted them.

## Money-action counts (added 2026-12-24)
Kept on the device in `finos_actions`: a count per ISO week, when the counter first ran, and the account that first uploaded. Sent only
with the `actions` consent and a signed-in session: user id, week, platform, count, first-session flag. Never amounts, names or text.
A second account on the same device starts from zero.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First version |
| 1.2 | 2026-12-25 | documentation engineer | Rechecked against f3ed1e1c |
| 1.3 | 2026-12-27 | documentation engineer | Rows re-read; audio deletion checked in code |
