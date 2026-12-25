# Motion

- Reduced motion: `css/base.css` cuts animation and transition time to near zero under `prefers-reduced-motion: reduce` and the in-app setting. `index.html` has its own blocks in `landing2.css`; `login.html` carries a copy. Not checked by eye.
- `transition: all`: 217 uses remain, 111 in shared stylesheets are now limited to colour, border, opacity, transform, shadow and filter. Inline page styles are unchanged.
- Endless animations: 204 declarations in 58 files. Open: decorative ones should stop or be pausable (WCAG 2.2.2).
