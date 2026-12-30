# FIN-OS wireframes (outline tier)

Reverse-wireframed from the live web pages on 23 Dec 2026. `screens.json` is the source of truth.
Scope: all pages (121 existing screens, 1 proposed 404 page, 6 redirects).

- [Sitemap](SITEMAP.md), [Flows](FLOWS.md), [State matrix](STATE_MATRIX.md), [Checker log](CHECK_LOG.md)
- Rebuild: `python3 wireframes/build.py`, then `python3 wireframes/wf_check.py wireframes/screens.json`

## Assumptions
- A-01 Web only. The Expo mobile app is not wireframed.
- A-02 Checkout is waived: FIN-OS takes no payments.

## Not verified
- P-01 to P-122 were reviewed on 29 Dec 2026 against the pages at 360px (first load, empty browser storage, no network). Reviewed entries are in `reviewed.json`; add more with `review_add.py`. Filled-in states, long results and desktop layout were not checked.
- Primary actions are a proposed single main action per page; some differ from the button text on the page.
- Required states are targets, not confirmed to exist.
- 8 screens were read from source because the page did not load in time.
- Not built: HTML low-fi, per-screen specs, component list, hand-off packet. Gates G10 to G12 are skipped.
