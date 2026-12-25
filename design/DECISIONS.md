# Decisions

- **D-01** (23 Dec 2026) Addendum tokens live at the top of the focus section in `css/base.css`, not in a separate `tokens.addendum.css`: every page already loads it, so no page needs a new link. `css/design-tokens.css` token values are unchanged.
  - A-01 `--info-ink` (light): info colour as text, 4.10:1 to 5.71:1.
  - A-02 `--accent-fill`: brand blue under white text, 3.71:1 to 4.88:1.
- **D-02** One focus-ring rule in `base.css` uses `!important`, because inline `style="outline:none"` beats any selector. Exception to the lock rule, for accessibility.
- **D-03** Status text no longer blinks (`.term-status`, `.qs-tiny.pulse`): it faded below readable contrast.
- **D-04** Files with other uncommitted work (`financial-hub.html`, `profile.html`, `tax.html`, `finos-api.js`, `finos-context.js`, `profile.js`) were not edited by hand. Correction (24 Dec): the metadata script did add `<meta>` tags to `financial-hub.html`, `profile.html` and `tax.html`; the other edits in those files are not mine.
- **D-05** Revert: copy `design/archive/css-2026-12-23/` back over `css/`. HTML and JS edits revert with git, file by file after reading each diff: other sessions have uncommitted work in this tree, and a blanket checkout or folder copy would destroy it.
- **D-06** (24 Dec) Landing: the overlay rule is scoped to `div.intro`, because `<html>` carries the same class.
- **D-07** Phone login order is headline, sign-in, stories. The stories stay; they move below the form.
- **D-08** The menu button is hidden where there is no sidebar to open.
- **D-09** `404.html` added to the `.vercelignore` allowlist. `design/` and `wireframes/` stay unpublished.
- **D-10** Test server queue raised to 128 in `tests/smoke_pages.py`; the static audit skips `design/` and `wireframes/`.
