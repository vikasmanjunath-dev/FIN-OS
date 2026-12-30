# Bugs (writer: A3)

| id | area | bug | fix | status |
|----|------|-----|-----|--------|
| A3-001 | 6 | Arya panel ran stored values as HTML (goal chip, greeting, fallback, context pill, planner header); dead goals link | escaped at each builder; link -> life-goals-planner.html; panel tab sweep test | VERIFIED 13/13 |
| A3-002 | 10 | Voice launcher served its folder (.env, TLS key) on every network interface | `--bind 127.0.0.1` | FIXED, not run |
| A3-003 | 6 | Voice folder was served with `.env` and the TLS key | launcher serves `.web/` holding only the page | VERIFIED (404 for `.env`) |
| A3-004 | 10 | Chatbot allowed every origin and listened on all interfaces | local + finos1 origins, 127.0.0.1 | FIXED |
| A3-005 | 10 | Arya listened on all interfaces with auto-reload | 127.0.0.1; `ARYA_RELOAD=1` | FIXED |
| A3-006 | 10 | RAG upload read any file size into memory | 10 MB cap, 413 | FIXED, not run |
| A3-007 | 10 | Images ran as root; 4 could copy `.env` in; market-intelligence had no Dockerfile | `USER app`, `.dockerignore`, Dockerfile | FIXED, images not built |
| A3-008 | 2 | Explainer script threw on phones under 400px | stop below `<body>` | FIXED |
| A3-009 | 1 | SIP and tools links 404 | real targets | FIXED |
| A3-010 | 5 | Trade chart link accepted `javascript:` addresses | web addresses only | FIXED |
| A3-011 | 3 | Document upload error inserted as HTML, request had no time limit | escaped, 180 s limit | FIXED |
| A3-012 | 6 | `/api/chat` waited on the model past the edge limit | 24 s wait for the reply to start | FIXED |
| A3-013 | 7 | Couple page blamed login when the sign-in library failed to load | says so | FIXED |
| A3-014 | 10 | `/news` blank without a build | fallback linking to News | FIXED |
| A3-015 | 6 | Hindi money-score card showed `‹` for `<`: stored-value rewrite on top of a card that already escapes | plain `JSON.parse` for the two score reads | VERIFIED 87/87 |
| A3-016 | 2 | `₹∞` for huge typed values (opportunity cost, real return, buy vs rent) | years and rates capped at 100 | VERIFIED by probe |
| A3-017 | 10 | A1: `docs/ops/ENV_SWITCHES.md` is stale (`ARYA_RELOAD`, `CHATBOT_HOST` added) | run `python3 tools/gen_indexes.py` | OPEN (A1) |
| A3-018 | 10 | JS weight over budget (dashboard 718/696 KB, sip 294/270 KB). Already so on committed `main`, not from uncommitted work | default: load `arya-ai.js` on calculators on first use; do not raise the budget | DECIDED: owner told A4 to raise budgets (28 Dec), done; lazy arya-ai.js still possible |
| A3-019 | 2 | A2: `.calc-card` display changed `inline` -> `block` on `html/calculators.html` (`test_card_styles`) | confirm intended, then update the baseline, or revert | CLOSED: passes on rerun, not reproduced |
| A3-020 | 10 | 12 requests had no time limit (TradeBook sync, API helper, router model, quote fetch) | `AbortSignal.timeout` | VERIFIED, node tests |
| A3-021 | 10 | Alert badge, alert poll and TradeBook ticker kept requesting in hidden tabs | skip while hidden | VERIFIED, node tests |
| A3-022 | 7 | Last-backup date recorded in UTC (yesterday before 05:30 IST) | local date | VERIFIED `local-date.test.js` |
| A3-023 | 10 | Non-English users: `pwa-init.js` crashed when the translation engine was still loading (27 pages in the harness) | check the engine exists | VERIFIED |
| A3-024 | 6 | Chat page crashed when saved history was not a list or held nulls | keep only objects from a list | VERIFIED |
| A3-025 | 4 | Trading coach score history grew without limit within a day | keep last 50 | FIXED |
| A3-026 | 2 | Home loan page froze the tab, then showed ₹NaN, for a huge typed tenure or rate | tenure and rate capped at 100 | VERIFIED: 91/91 calculators clean, home-loan test |
| A3-027 | 10 | 26 site files are offloaded to iCloud; an undelivered one stalls the service-worker install locally (`icon-192.svg`) | owner: keep the folder downloaded (Finder, "Keep Downloaded") or move it out of iCloud; not a code bug | OPEN (owner) |
| A3-028 | 5 | TradeBook CSV exports let notes/strategy/symbol run as spreadsheet formulas; audit export was unquoted | one `csvCell` in each export | VERIFIED |
| A3-029 | 7 | Backup omitted TradeBook `tb_` data, coach and agent history (lost on restore) | included; credentials excluded | VERIFIED |
| A3-030 | 7 | "Delete all my data" left TradeBook data, PIN hash and sync key on the device | pattern covers `tb_`, `tc_history_`, `arya_` | VERIFIED |
| A3-031 | 1 | Debt payoff month one late when today is the 29th-31st | step from the 1st | FIXED |
| A3-032 | 5 | TradeBook deleted tags, rules, snapshots and templates on one tap, no undo | ask first | FIXED |
| A3-033 | 5 | TradeBook: an undated trade crashed dashboard/journal/monthly charts; any JSON was accepted as a backup | skip undated rows; require a trades list | FIXED |
| A3-034 | 9 | App reloaded itself on first visit and mid-typing on update | reload only if untouched | VERIFIED |
| A3-035 | 8 | TradeBook: one trade with no date or symbol blanked dashboard, journal, analytics and hub screens | rows repaired on read; weekly card skips undated | VERIFIED |
| A3-036 | 6 | 37 date keys came from UTC: yesterday's date before 05:30 IST, week and month edges a day off | local `sv-SE` date; guard test | VERIFIED |
