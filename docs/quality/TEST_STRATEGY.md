# DOC-16 Test strategy
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: tester   Answers: how the project is tested
Classification: internal
Source of truth: `package.json`, `mobile/package.json`, `.github/workflows/ci.yml`
Current as of: f3ed1e1c, 2026-12-25 (rows about changed code re-read)

Results live in [STATE](../STATE.md).

| Level | Command | Runs when |
| --- | --- | --- |
| Static audit and search index | `npm run check` | CI, every push and pull request |
| Site and SML JavaScript | `node --test tests/*.test.js sml/tests/js/*.test.js` | CI |
| Backend subset | `python -m pytest` on four files named in `ci.yml` | every push and pull request |
| All Python | `python -m pytest tests -q` | nightly, and by `npm test` locally |
| Browser | Playwright files named in `ci.yml` | CI |
| Whole-site smoke, CSP, phone layout | `tests/smoke_pages.py`, `csp_check.py`, `mobile_check.py` | nightly 03:00 IST |
| Mobile | in `mobile/`: `npm test`, `npm run typecheck`, `npm run lint` | CI `mobile` job; `npm run reels:check` by hand |
| Dependency audit | `pip-audit` (report only) and `npm audit` | CI |
| SML | `sml/scripts/verify.sh` | by hand |

Only one test or build runs on the machine at a time: `lockf -k ~/Library/Caches/finos-test.lock sh -c '<command>'`.

## Release checks added 2026-12-24
`tests/test_usage_sql.py` (real local PostgreSQL), `tests/test_usage_counts_e2e.py`, `tests/test_first_action_path.py`,
`tests/test_backup_script.py`, `tests/actions.test.js`, `mobile/__tests__/actions.test.mts`,
`mobile/scripts/release-sql-check.py`.

Documentation gates: `python3 -m pytest tests/test_docs_check.py` (checker rules and index drift), by hand, and in the nightly full run.
`.github/workflows/probe.yml` runs `scripts/probe_exposure.sh` against the live site every 30 minutes. A manual run on 2026-12-27 failed.

## Not tested
Real devices, live Supabase, voice end to end, Docker and nginx. Most backend tests run only in the nightly job.

## Regression policy
A fixed defect gets a test that failed before the fix.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First version |
| 1.2 | 2026-12-25 | documentation engineer | Rechecked against f3ed1e1c |
| 1.3 | 2026-12-27 | documentation engineer | Rechecked against `ci.yml`; live probe job added |
