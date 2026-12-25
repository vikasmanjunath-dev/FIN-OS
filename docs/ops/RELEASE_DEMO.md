# DOC-17 Release checklist and demo script
Version: 1.0   Date: 2026-12-23   Status: DRAFT
Owner: project owner   Reader: whoever releases or demos   Answers: the exact steps
Classification: internal
Source of truth: [RELEASE_RUNBOOK](RELEASE_RUNBOOK.md), [DEPLOYMENT](DEPLOYMENT.md)
Current as of: f20f7c0, 2026-12-23. Demo script NOT VERIFIED (not run).

## Release checklist
- [ ] [Ship readiness](../quality/SHIP_READINESS.md) has no P0
- [ ] `npm run predeploy` and `npm test` pass; mobile tests and typecheck pass
- [ ] Sensitive rows in the [review checklist](../quality/REVIEW_CHECKLIST.md) ticked
- [ ] [CHANGELOG](../../CHANGELOG.md) and [STATE](../STATE.md) updated
- [ ] After deploy, `curl -I https://<site>/voiceagent/.finos_key.pem` returns 404
- [ ] Owner sign-off

## Demo script
| Step | Action | Expected | Fallback |
| --- | --- | --- | --- |
| 1 | Run `python3 -m http.server 8000`, open `http://localhost:8000` | landing page | use the live site |
| 2 | Open `html/tools.html`, pick a calculator | result updates | another calculator |
| 3 | Open `html/reels.html` | a reel plays | phone app Reels tab |
| 4 | Switch language to Hindi in Settings | chrome in Hindi | stay in English |

Do not demo sign-in: the account service is reported unreachable.

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-23 | documentation engineer | First version |
