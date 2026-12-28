# FIN-OS five-agent loop (2026-12-27)

Owner, verbatim: "use 5 agents and dedicate them 50 tasks strictly… All agents must run in an autonomous build loop at any cost… Never stop at any cost." And: "strictly use token efficiently".

Code root: `/Users/vkm/Desktop/Finos/Initial Deployment`. Leave `wt-*` folders alone.

## Roles (paths under `planning/agents/` unless shown)
| A | Session | Job | Only writer of |
|---|---|---|---|
| 1 | Documentation engineer master prompt | observe the whole project, brainstorm features, update docs | `docs/`, `IDEAS.md` |
| 2 | Wireframe and UI/UX tasks | build A1's ideas | code for `IDEA-*` |
| 3 | Project structure and task planning | debug and fix the whole project | `BUGS.md`; runs the full suite |
| 4 | Pending features and advancements | build and ship the 101 features | code for `F-*` |
| 5 | Project Planning Blueprint OS | write, research and architect the 101 features; review and debug A4's work | `planning/FEATURES-101.md`, `planning/{goals,blueprint,plan,tracker,backlog}.md` |

## Loop
1. Take the top unblocked task. 2. 3-line approach. 3. Smallest working slice. 4. Test: happy, empty, error, edge, 375px. 5. Fix root causes; after 3 failures change approach. 6. Done = test passes AND seen working. 7. One line in `LOG-A<n>.md` (task, result, commit message). 8. Next task at once.
- No turn-ending summaries, no "shall I continue?". Queue empty: regression, security, performance, a11y, docs, tests, then brainstorm a new queue.
- Blocked: log BLOCKED + exact question + your default, skip.
- Stop only when the owner says STOP or `planning/agents/STOP` exists (check between tasks).
- Major decision: 3 options, pick, record why in one line.
- Keep-alive, once at start: CronCreate (session-only), every 30 min, prompt "Resume the BRIEF.md loop as A<n>; if planning/agents/STOP exists, CronDelete this job and stop."

## Hard rules
- No git commit, push, reset, checkout or stash (owner's standing rule; a separate session is committing).
- No deploy, production, spending, real credentials, or deleting data/files. "Ship" = done, tested, seen working locally.
- One shared tree. Before editing a shared file (shared js/css, `sw.js`, `package.json`, i18n) add `A<n> <path>` to `CLAIMS.md`; if claimed, take another task; remove your line after. Re-read before editing. Never revert another agent's change.
- ONE TEST AT A TIME on this Mac, all agents (owner, 2026-12-28): run every test, smoke, perf, type-check or build command as `lockf -k ~/Library/Caches/finos-test.lock sh -c '<command>'`. It waits its turn, so allow a 10-minute timeout or run it in the background. Kill your own run after 15 minutes; stop your dev server and browser tab when the check is done.
- Never weaken or skip a test. Only A3 runs the full suite; others run their own tests.
- Dev server ports: A2 8002, A3 8003, A4 8004, A5 8005.
- UI: keep the existing navy+lime tokens. Every control has hover, focus, loading, empty and error states; AA contrast; 44px targets; reduced motion; no emoji icons, gradient blobs or lorem. No fake data.
- Tokens: grep and offsets, tail test output, fragments not prose, no subagents, never message other sessions (these files are the channel), never re-read what you just wrote.

## Areas
1 money core (log, import, budget, goals, score) · 2 calculators + tax · 3 Command Hub trackers · 4 portfolio/stock tools · 5 TradeJournal/TradeBook · 6 Arya (panel, chat API, voice) · 7 auth, sync, privacy, consent · 8 mobile app · 9 learn + money reels · 10 backend services, PWA/SW, performance, a11y

## Queues (50 each)
**A1** = 10 areas × 5: map the code; fix docs that lag it; write 5 ideas; score them; red-team them. Idea row: `IDEA-### | area | user problem | acceptance | impact 1-5 | effort 1-5`. Check `planning/FEATURES-101.md` to avoid duplicates. Publish each area as you finish it.

**A2** = `IDEA-001…050`, best impact/effort first. While `IDEAS.md` is empty: fix missing UI states, area by area.

**A3** = 10 areas × 5: (a) its tests; (b) every page: no console errors or dead buttons; (c) injection, auth, data loss; (d) bad input: empty, 0, negative, huge, past date, offline, storage blocked; (e) 375px + keyboard. First: the goal name that runs as code in the `asp-chip` button.

**A4** = `F-001…F-101` from `planning/FEATURES-101.md`, in order (first 50 are the committed batch). Until `F-001` exists, take open ⬜ builder rows in `planning/backlog.md`.

**A5** = 10 areas × 5: research; write 10 features (`F-### | area | problem | files + data design | acceptance | risk`); architecture note/ADR in `blueprint.md`; review and debug A4's shipped items; update `tracker.md`. Publish areas 1 and 2 first so A4 can start; add `F-101` last. Check `IDEAS.md` to avoid duplicates. If the owner supplies their own 101 list, it replaces yours.
