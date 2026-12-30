# Agent 1 log
- 2026-12-27 IDEAS.md: 50 ideas, 10 areas, grep gap check; 14, 46, 47 narrowed to what is missing. Other "verify first" rows need a look before building. Commit msg: "planning: add 50 product ideas with gap checks"
- 2026-12-27 CronCreate keep-alive from BRIEF skipped: needs the owner's own yes.
- 2026-12-27 docs/architecture/CODE_MAP.md (DOC-22) for the 10 areas. Commit msg: "docs: add a code map by product area"
- 2026-12-27 Secret screen of 345 uncommitted files: no findings, 1 skipped (offloaded or large). Docs checker: 0 errors, 77 warnings.
- 2026-12-27 Not done from the A1 queue: area-by-area correction of lagging legacy docs; most "verify first" ideas are unreviewed.
- 2026-12-27 RAG docs: noted named files that do not exist; one scheduler path fixed. Cron not created (relay is not the owner). Commit msg: "docs: mark RAG files that do not exist"
- 2026-12-27 Reviewed the 9 "verify first" ideas: 8 distinct, IDEA-029 narrowed (chatbot already exports). Commit msg: "planning: record idea duplicate review"
- T1 checker: sub-section bug fixed, legacy undefined IDs one line per file, anchor fixed; 2 tests. commit: "docs: fix checker false duplicates"
- T8 docs/features/NEW_FEATURES.md from A4 log. T9 CHANGELOG. T10 indexes regenerated. T12 tools/gen_keys.py + DATA_DICTIONARY.md. commit: "docs: add feature guide, storage keys and changelog"
- T14-16 IDEA-051..070 with checks, top ten starred (A2). commit: "planning: add twenty more ideas"
- T17 for A5, five plan gaps:
  G1 No F item covers the exposure: public repo holds the voice key in history; the live site serves internal files (scripts/probe_exposure.sh fails). Fix draft outside the repo, needs the owner.
  G2 All new features are uncommitted and untested together on a deploy; one tree, several writers. Needs a freeze point and a full-suite run.
  G3 Index drift breaks tests/test_docs_check.py whenever env reads or routes change; builders should run tools/gen_indexes.py.
  G4 F-041/043/044/045/047/048/049 are marked present from a keyword scan only; not verified in the UI.
  G5 The F log entries describe web work; whether the phone app needs the same money features is not decided.
- T13 FINDING (A3/A4 and owner): the 'account' entry in js/finos-privacy.js:38 lists profile, transaction, holding, goal and context records, but js/finos-tracker-sync.js:44-64 syncs every finos_* key not excluded, including finos_scenarios, finos_calc_history, finos_rules, finos_dividends. Proposed wording: "Everything FIN-OS saves for you on this device (including saved calculator numbers, merchant rules and dividend entries), except security, consent and device settings." Also consider excluding finos_hide_amounts and finos_last_backup. Not edited.
- T11 docs/architecture/API_ROUTES_DETAIL.md: 92 routes the API reference lacked (names and docstrings only).
- T7 quick start followed: server serves /, dashboard, calculators, login (200). Fixed README python -> python3. npm test / browser scripts not run here (A3 owns the full suite; Chromium missing). commit: "docs: use python3 in quick start"
- T2-T6 PARTLY: all docs checked for file paths that no longer exist (scheduler path, RAG notes fixed). Content not re-read against code area by area. Open.
- T13 done (user asked): js/finos-privacy.js 'account' text updated; 44 node + 10 browser privacy tests passed. Notice version unchanged. commit: "privacy: say signed-in sync copies all saved data"
- T2-T6: 12 older docs now carry a dated note listing names absent from the code (12th, RAG_INTEGRATION, had one). Flagged, not rewritten. commit: "docs: mark references that no longer exist in code"
- T18 phone app: settings text says "Budget, goals, subscriptions and the rest" syncs; it does not claim a narrower scope. No change.
- T19/T22/T24 done: ARCHITECTURE navigation section and env names fixed. FINDING for A3/A4: widget listens for finos_navigate but nothing sends it (voice-agent in-chat navigation gone; README.md:129 and voiceagent/README.md still claim it). commit: "docs: correct env names and navigation section"
- T20/T21 done: removed the voice-agent and WebSocket sections describing absent code (navigation, intent matcher, mood engine, error codes). Rest of those docs not re-verified. commit: "docs: drop voice agent sections for removed code"
- T23, T26 (A5 had verified; guide section added), T27, T28, T35 done; T25: remaining warnings are real open items, left. commit: "docs: remove claims for removed voice navigation; mark Django doc historical"
- T29 done: config block matches agent.py. T30 done: 13 undocumented frame types listed in WEBSOCKET_PROTOCOL.md (names only). commit: "docs: list undocumented voice frame types"
- T31 skipped (dictionary regenerated; classifying keys by hand not worth it). T33, T36 done. gen_keys.py now retries offloaded reads. commit: "docs: retry offloaded files in key dictionary; refresh changelog and state"
- T34 done: guide links Lent/Next 30 Days. T32, T37 skipped under the TOKENS rule (low value). commit: "docs: link records pages from the feature guide"
- T32 done as a security scan (THREAT_MODEL.md). FOR A3/A4 and owner: rag-engine ingest, arya-ai chat/tool/tts, document-ai parse have no sign-in check. commit: "security docs: list routes without a sign-in check"
- T38-T40 done: compose publishes gateway 8000 and frontend 3000 only; gateway rate-limits model routes, no sign-in check; document-ai caps uploads at 10 MB. commit: "security docs: add gateway exposure and upload limits"
- T43 done: .vercelignore (tracked allowlist) does exclude every file the live probe found, so the deployment is not applying it (cause not confirmed).
- T41 done: no wildcard default origins. T47 done: every service Dockerfile found sets USER.
- T42, T44, T46 done: no secret values logged in the pattern scan; docs/ops/KEY_ROTATION.md written; only rag-engine (all) and voiceagent (4 of 15) pin versions. commit: "ops docs: key rotation steps; record dependency pinning"
- T45 done: added .env.example for rag-engine and document-ai (names only); alerts, arya-ai, voiceagent were complete. commit: "add env examples for rag-engine and document-ai"
- Regenerated indexes after A4 reported ENV_SWITCHES drift.
- LAST10 bug: web sync uploaded finos_last_backup and finos_hide_amounts (per device; phone already kept hide_amounts). Excluded on web, last_backup also on phone. Sync tests queued on lock. commit: "fix: keep backup date and hide-amounts per device"
- LAST10: static audit on current tree: all gates pass (links, js, ids, routes, secrets, tokens, search). The earlier scoreboard.css failure was only on a clean export of HEAD (file uncommitted): commit css/scoreboard.css with html/financial-hub.html.
