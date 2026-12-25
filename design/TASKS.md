# FIN-OS UI/UX task list

Started 23 Dec 2026. Built from the three prompts: **UX** (UI/UX transformation), **DE** (Design-Engineer master), **WF** (Universal wireframe).

Status: `[ ]` open, `[~]` in progress, `[x]` done with evidence, `[!]` needs your decision.
Priority: **P0** blocks use or excludes people, **P1** slows or confuses a main task, **P2** trust and polish, **P3** consistency and hand-off.

## Assumptions (nobody was asked; say if wrong)

- A-01: the product is this repo's static website (`index.html` + `html/`). The Expo app is a later pass.
- A-02: level **Restructure**, taking the smallest change first (UX §4 default).
- A-03: domain pack **fintech** (WF §8.4, DE §3). Currency and locale are Indian.
- A-04: `css/design-tokens.css` is locked. New values go in an addendum, per UX §5.
- A-05: nothing is committed (your standing rule). Originals are in `design/archive/`.

## P0: blocks use or excludes people

- [x] T01 Focus rings removed by `outline: none` in 20 stylesheet rules (UX G1, G4; DE §11)
- [x] T02 12 undefined CSS variables; separate real bugs from runtime ones (UX G1)
- [x] T03 `outline: none` inside JS-injected and inline page styles
- [x] T04 Run axe on every page, light and dark, 390 and 1280 px (UX G3)
- [x] T05 Fix every axe *critical* violation
- [x] T06 Fix every axe *serious* violation (contrast, names, roles)
- [x] T07 Success and info colours used as text fail 4.5:1 in light theme (3.30, 4.10)
- [x] T08 White text on `--accent-primary` is 3.71:1
- [x] T09 Horizontal overflow at 390 and 320 px (UX G6, DE §13)
- [~] T10 Keyboard walk-through of main flows: order, traps, Escape, focus return (UX G4) — traps and dialogs checked by script; tab order not reviewed

## P1: main tasks slow or confusing

- [~] T11 One `h1`, landmarks and skip link on every page (WF G9, DE §11) — two multi-screen pages keep several h1
- [x] T12 Targets under 24 px; raise touch controls to 44 px (UX §6, WF G7)
- [x] T13 Five-second test: six core pages reviewed by eye, see AUDIT.md
- [!] T14 One primary action: Home and Dashboard compete; which one leads is your call
- [ ] T15 State matrix per component: loading, empty, error, offline, success (UX §6, DE §8)
- [~] T16 Form walk-through: visible labels, inline errors, input kept, right keyboard (UX lens 5) — keyboard and autocomplete only
- [!] T17 Calculators: several state no assumptions or as-of date — the wording is financial copy and needs your approval
- [!] T18 Navigation: current item is marked; there are 9 top items against a target of 6 — merging them is your call
- [x] T19 Destructive actions: confirm, name the object, undo where possible (UX lens 10)

## P2: trust and polish

- [x] T20 Anti "vibe-coded" audit with file and line evidence (DE §4): glows, gradients, emoji icons, buzzwords
- [~] T21 Invented proof or live-looking sample data (DE §1.6, WF §14.2) — random data not traced to the screen
- [!] T22 Copy pass: verb-first buttons, banned words, error and empty messages (DE §10) — product voice and one FD claim are yours to decide
- [~] T23 Token lint: count raw colour literals and reduce, starting with shared stylesheets (UX §5) — counted, not reduced
- [ ] T24 Consolidate 21 breakpoints to 3 (UX F-07, §8)
- [~] T25 Reduced motion: nothing moves, nothing hidden (UX G8) — rules present, not checked by eye
- [~] T26 `transition: all`, layout-property animation, endless loops without pause (UX §8, DE §9) — shared stylesheets only
- [x] T27 Forced colours: every button keeps an edge (rule in base.css and login.html)
- [~] T28 `100vw` to `100%`, `100vh` to `svh`, safe-area padding (UX §8) — svh done; safe-area partial
- [~] T29 Performance: LCP, CLS, INP, JS and CSS weight against DE §11 budgets (UX G10) — page weight only
- [x] T30 SEO: titles, descriptions, Open Graph, theme-color, 404 page (DE §11)

## P3: system, wireframes and hand-off

- [x] T31 `screens.json` for every page, reverse-wireframed (WF mode REVERSE)
- [x] T32 Sitemap and flows with unhappy paths (WF §11.4, UX `FLOWS.md`)
- [x] T33 Domain coverage gaps against the fintech pack (WF G6)
- [x] T34 Run `wf_check.py` gates G1 to G12
- [x] T35 `design/DESIGN_SYSTEM.md` with token tables generated from CSS
- [x] T36 `design/AUDIT.md` problem list with severity and top ten
- [x] T37 `design/DECISIONS.md`, `MOTION.md`, `A11Y.md`, `GATE_LOG.md`, `NOT_VERIFIED.md`, `CHANGELOG.md`
- [!] T38 Three concept directions for a visual redesign; you pick one before it is built (UX §4 phase 3)
- [~] T39 Screenshots at seven widths: core pages only, several runs failed on network drops
- [ ] T40 Fresh-reviewer pass (UX G12, WF R1 to R5)
- [x] T41 Full test suites and static audit run (see GATE_LOG.md)
- [x] T42 Completion report (REPORT.md)

## Batch A: close what is measured

- [x] T43 Fix light-theme contrast in the simulator guide
- [x] T44 Fix light-theme contrast in investor-mindset navigation
- [x] T45 Fix the learn-metrics tag colour
- [x] T46 Fix the last target-size failures (fd-tracker, life-goals-planner, simulator-landing)
- [x] T47 Re-run axe on all pages: zero failures
- [x] T48 Keyboard focus probe on every page; fix invisible focus
- [x] T49 Keyboard traps: Tab leaves every page region
- [x] T50 Escape closes dialogs, drawers and panels; focus returns

## Batch B: structure and metadata

- [~] T51 Exactly one `h1` per page — two multi-screen pages
- [x] T52 A `main` landmark per page
- [x] T53 A skip link per page
- [x] T54 `lang` on every page
- [x] T55 Viewport meta that allows zoom
- [x] T56 A unique title on every page
- [x] T57 Meta description on the 9 pages without one
- [x] T58 Open Graph tags on the 44 pages without them
- [x] T59 `theme-color` meta on every page
- [x] T60 A 404 page with a way back
- [x] T61 Every image has `alt`
- [x] T62 Broken internal links: none
- [x] T63 Dead `href="#"` links made buttons or real links

## Batch C: motion, layout and CSS hygiene

- [x] T64 Reduced-motion safety net on pages without base.css — login and landing covered
- [x] T65 `100vw` replaced where it causes overflow
- [x] T66 `100vh` gets an `svh` fallback
- [~] T67 Safe-area padding on fixed bottom controls — back button and toolbar only
- [x] T68 `transition: all` narrowed in shared stylesheets
- [!] T69 Endless animations stop or pause — needs your choice which animations to keep
- [~] T70 Forced colours: onboarding and login fixed and seen; other pages not reviewed
- [x] T71 Layout at 320 px: no horizontal scroll
- [~] T72 Text at 200 percent: nothing clipped — root font size only; px text does not scale
- [x] T73 Number inputs ask for the right keyboard (`inputmode`)
- [x] T74 Inputs have `autocomplete` where it applies
- [x] T75 Password and email fields correct on login

## Batch D: checks and regression guards

- [x] T76 Full JavaScript tests
- [x] T77 Python tests: 859 pass, 1 skipped, 1 fail from another session
- [x] T78 Token lint after all edits
- [x] T79 A test guards focus rules and undefined variables
- [x] T80 A test that guards page metadata
- [x] T81 Service worker cache name current
- [x] T82 Console errors on every page load
- [~] T83 Page weight per page against budget — local files only, no budget comparison

## Batch E: documents and hand-off

- [x] T84 Wireframe HTML for core pages; gates G10 and G11
- [x] T85 Per-screen specs for core pages; gate G12
- [x] T86 `DESIGN_SYSTEM.md` generated from the CSS
- [x] T87 `AUDIT.md`, `A11Y.md`, `MOTION.md`, `NOT_VERIFIED.md`, `CHANGELOG.md`
- [~] T88 Screenshot matrix: six of ten core pages captured
- [x] T89 Commit message draft for the owner
- [x] T90 Completion report
