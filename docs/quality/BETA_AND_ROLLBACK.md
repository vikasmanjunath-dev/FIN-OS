# Beta triage, device results and rollback rehearsal

Templates for T-301, T-307 and T-401. Steps for releases and rollback stay in `docs/ops/RELEASE_RUNBOOK.md`; targets in `planning/blueprint.md` §7 and §10.

## Beta feedback triage (daily)
| Level | Means | Act by |
|---|---|---|
| P0 | another person's data visible, money or PII sent without consent, data lost, sign-in broken for most people | same day; consider rollback |
| P1 | a wrong money figure, a core flow (sign-in, import, log, budget, goal, Money Score) fails | 72 hours |
| P2 | wrong but there is a way round it; layout or wording that confuses | before launch if cheap |
| P3 | idea or cosmetic | after launch |

| Date | Tester | Device | Page or screen | What happened | What was expected | Level | Status |
|---|---|---|---|---|---|---|---|

Never paste amounts, names, statement rows or screenshots of accounts into this table.

## Device results (run `docs/mobile/DEVICE_TEST_CHECKLIST.md`)
| Date | Device and OS | Build | Sections run | Passed | Failed (ids) | Notes |
|---|---|---|---|---|---|---|

Exit: 2 devices (low-end Android, iPhone Safari), 0 open P0 or P1.

## Rollback rehearsal (on a preview, not production)
- [ ] Note the current good deployment URL.
- [ ] Deploy a preview with a visible harmless change.
- [ ] Start a timer. Promote the previous deployment.
- [ ] `npm run stamp`, so installed apps fetch the old files again.
- [ ] Confirm the change is gone in a normal window and in an installed PWA.
- [ ] `scripts/probe_exposure.sh <url>` exits 0.
- [ ] Stop the timer. Target: under 5 minutes.
- [ ] Android: point `html/download.html` at the previous release and confirm its checksum.

| Date | Minutes taken | Who | Problems found |
|---|---|---|---|
