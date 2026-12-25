# Changelog

Back-filled on 2026-12-23 from git history; only the listed releases and dates come from commit subjects.

## Unreleased (uncommitted, 2026-12-24)
- Fixed: the chat panel showed typed messages, saved agent runs, memories and agent output as HTML; now as text.
- Weekly report and funnel queries (`scripts/wama_report.py`, `scripts/funnel.sql`).
- Money-action counts on web and phone, uploaded only with consent (`supabase/usage_weekly.sql`).
- Voice agent takes the user id from a verified token; `api/chat.js` requires a signed-in token.
- Encrypted database dump script, live-site probe workflow, CI jobs for the full Python suite, the phone app and advisories.
- Unsupported "most complete" and blanket privacy claims removed or narrowed.

## Unreleased (uncommitted, 2026-11-22)
- Bulk fundamentals route used by the phone screeners; quote `price_time`; MF search returns 503 when the list is not loaded.
- Tax pages prefer the exact income over the profile bucket midpoint.
- Profile page: optional age, "Prefer not to say" income.
- See `docs/ops/OPEN-ITEMS.md`.

## 2026-11-22
- Default chat model is `google/gemini-2.5-flash-lite`.

## app 1.4.2, 2026-11-20
- Docs and backends restructured, landing page rebuilt, Hindi gaps filled.

## app 1.4.1, 2026-11-10
- Recorded reel voice, learning loop, phone design system v2.
- Router 0.5.1 became the default (2026-11-09).
