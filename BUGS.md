# Bugs

## B01 Losses could not be typed on iPhone (R01)
Repro: trading coach, "Today's P&L", iOS keypad. Cause: the design pass added `inputmode="decimal"`, whose keypad has no minus. Fix: removed from 9 fields that can be negative. Guard: `tests/ui-quality.test.js`.
## B02 settings.html character set declared after byte 1024 (R03)
Older than the pass. Fix: moved to the top of head. Guard: same test file.
## B03 Two "Skip to content" links on five pages (R04)
Repro: Tab on roadmap.html. Cause: `finos-a11y.js` only looked for its own link id, not the static link the pass added. Fix: it now skips pages that ship a skip link.
## B04 Navigation items shrank to their text on the investor pages (R07)
Repro: investor-mindset.html side navigation, item width 63 px before, 40 px after. Cause: the tap-target rule set `display:inline-flex` on `a.nav-item.hover:text-white`, outranking the link's `flex` class. Fix: `:not(.flex)`. Verified 63 px again.
## B05 Custom accent ignored by settings buttons (found by review)
`--accent-fill` derives from `--accent-primary`; prefs set `--accent`. Fix: mix from `--accent`.
## B06 Closing menus and panels snapped shut (R09)
The pass narrowed `transition: all` and left out `visibility`. Fix: added to all 111 lists. Guard: ui-quality test.
## B07 Two focus rings on the search field (R11)
Fix: `#fs-input` excluded from the global ring; its bar already draws one.
## B08 Onboarding cut off on short phones, and jumped on load (R21)
Older than the pass. At 320x568 the card started 57 px above the screen on a page that could not scroll. Cause: `top:50%; translateY(-50%)` with `body {overflow:hidden}`. Fix: margin from a fixed height, page scrolls, space held for step 1. Layout shift 0.127 to 0.007.
## B09 Home, dashboard, settings, tax shifted as scripts filled them (R17)
Older than the pass. Layout shift 0.29, 0.39, 0.19, 0.48. Fix: hold the affected blocks unseen until filled (CSS reveals after 2 s regardless); reserve the tax calculator's height. Now 0.007, 0.022, 0.016, 0.
## B10 Clickable blocks unusable by keyboard (R24)
Older than the pass. 14 kinds of `div`/`span` with onclick had no focus or Enter/Space. Fix: `finos-a11y.js` upgrades them.
## B11 Trading simulator unusable on phones (R61)
Older than the pass. `body` is `h-screen overflow-hidden`; at 390x844 and 320x568 the chart and order panel had 0 height. Fix: stack and scroll below 900px (`css/trading-simulator.css`). Desktop unchanged.
## B12 Small touch targets (R56)
Toast close 13x16 px and five text controls under 24px. Fix: `css/base.css` target floor.
## B13 121 pages requested a missing favicon.ico (R67)
Fix: link the app icon (and the manifest on 20 pages).
