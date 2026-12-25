# DOC-16 Test strategy
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: documentation   Reader: tester   Answers: how the project is tested
Classification: internal
Source of truth: `package.json`, `mobile/package.json`, `.github/workflows/ci.yml`
Current as of: f20f7c0, 2026-12-23

Results live in [STATE](../STATE.md).

| Level | Command | Runs when |
| --- | --- | --- |
| Static audit and search index | `npm run check` | CI, every push and pull request |
| Site and SML JavaScript | `node --test tests/*.test.js sml/tests/js/*.test.js` | CI |
| Backend subset | `python -m pytest` on four files named in `ci.yml` | CI |
| All Python | `python3 -m pytest tests -q` (`npm test`) | by hand |
| Browser | Playwright files named in `ci.yml` | CI |
| Whole-site smoke, CSP, phone layout | `tests/smoke_pages.py`, `csp_check.py`, `mobile_check.py` | nightly 03:00 IST |
| Mobile | in `mobile/`: `npm test`, `npm run typecheck`, `npm run lint`, `npm run reels:check` | by hand; not in CI |
| SML | `sml/scripts/verify.sh` | by hand |

## Release checks added 2026-12-24
`tests/test_usage_sql.py` (real local PostgreSQL), `tests/test_usage_counts_e2e.py`, `tests/test_first_action_path.py`,
`tests/test_backup_script.py`, `tests/actions.test.js`, `mobile/__tests__/actions.test.mts`,
`mobile/scripts/release-sql-check.py`.

## Not tested
Real devices, live Supabase, voice end to end, Docker and nginx. CI does not run the mobile tests or most backend tests.

## Regression policy
A fixed defect gets a test that failed before the fix.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First version |
