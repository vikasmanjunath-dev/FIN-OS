// FIN·OS Bloomberg Dark Design System
// Mirrors css/design-tokens.css from the web app

export const Colors = {
  // Backgrounds: the website's navy (css/landing2.css), so app and site read as one product
  bg:        '#040A1B',
  surface:   '#0B1531',
  surfaceAlt:'#121F43',
  overlay:   'rgba(255,255,255,0.04)',

  // Borders
  border:    'rgba(255,255,255,0.09)',
  borderMed: 'rgba(255,255,255,0.16)',
  borderHi:  'rgba(255,255,255,0.24)',

  // Brand accents. The names are kept (screens already use them); `cyan` is the primary tint, now lime.
  cyan:      '#B6FF3B',
  teal:      '#3DDC97',
  purple:    '#4F7CFF',
  purpleInk: '#9DB5FF',   // blue for TEXT on dark surfaces; #4F7CFF is for fills
  gold:      '#FFC24B',
  red:       '#FF6B75',
  orange:    '#FF8A4C',

  // Text
  textPrimary: '#EAF0FF',
  textMuted:   '#96A6CC',
  textDim:     'rgba(255,255,255,0.55)',

  // Gradients (as arrays for LinearGradient)
  gradientCard:  ['#0B1531', '#121F43'] as const,
  gradientCyan:  ['rgba(182,255,59,0.15)', 'rgba(182,255,59,0.0)'] as const,
  gradientTeal:  ['rgba(61,220,151,0.15)', 'rgba(61,220,151,0.0)'] as const,
  gradientPurple:['rgba(79,124,255,0.15)', 'rgba(79,124,255,0.0)'] as const,
};

/** The lime score block stays lime in both themes; lib/themeCore.ts leaves these values alone. */
export const Brand = {
  lime: '#B8FF3C',
  ink: '#07122B',
  edge: '#679A0F',                  // the pressable ledge under the navy button on the lime block
  track: 'rgba(7,18,43,0.14)',
};

/** Manrope + JetBrains Mono, as on the website. lib/theme.ts picks the Manrope file from each style's fontWeight. */
export const Fonts = { mono: 'JetBrainsMono_800ExtraBold' };

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radii = {
  sm:  10,
  md:  16,
  lg:  22,
  xl:  30,
  full: 9999,
};

export const Typography = {
  h1: { fontSize: 28, fontWeight: '800' as const, color: Colors.textPrimary },
  h2: { fontSize: 22, fontWeight: '700' as const, color: Colors.textPrimary },
  h3: { fontSize: 19, fontWeight: '800' as const, color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400' as const, color: Colors.textPrimary },
  caption: { fontSize: 12, fontWeight: '400' as const, color: Colors.textMuted },
  label: { fontSize: 13, fontWeight: '700' as const, color: Colors.textMuted },
  mono: { fontSize: 13, fontFamily: 'monospace' as const, color: Colors.textPrimary },
};

/** Shared button geometry. Every button is at least 48 px tall (Apple asks 44 pt, Android 48 dp), uses the same corner radius and the
 *  same label size, so screens stop inventing their own. Colours stay per screen (the accent of the feature it belongs to). */
export const Btn = {
  base: { minHeight: 48, borderRadius: Radii.md, paddingHorizontal: Spacing.md, paddingVertical: 12, alignItems: 'center' as const, justifyContent: 'center' as const, flexDirection: 'row' as const, gap: Spacing.sm,
    borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.24)' },   // the chunky ledge: every button looks pressable
  text: { fontSize: 15, fontWeight: '800' as const },
  small: { minHeight: 44, borderRadius: Radii.full, paddingHorizontal: Spacing.md, paddingVertical: 8, alignItems: 'center' as const, justifyContent: 'center' as const },
  link: { minHeight: 44, justifyContent: 'center' as const },
};

// ───────────────────────── Design system v2 (additive; the tokens above are unchanged) ─────────────────────────

/** Semantic names for the palette, so a screen says what a colour MEANS (label, separator, tint…) rather than which hex it is. */
export const Semantic = {
  label: Colors.textPrimary, secondaryLabel: Colors.textMuted, tertiaryLabel: Colors.textDim,
  separator: Colors.border, separatorStrong: Colors.borderMed,
  background: Colors.bg, groupedBackground: Colors.surface, elevatedBackground: Colors.surfaceAlt, fill: Colors.overlay,
  tint: Colors.cyan, destructive: Colors.red, success: Colors.teal, warning: Colors.gold,
};

/** The type scale (tuned for a data-dense finance app: body is 15, not 17). Large sizes get tight tracking, as on Apple platforms.
 *  Weights are limited to 400 / 500 / 600 / 700. */
export const Type = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700' as const, letterSpacing: -0.7, color: Colors.textPrimary },
  title1:     { fontSize: 28, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.5, color: Colors.textPrimary },
  title2:     { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.35, color: Colors.textPrimary },
  title3:     { fontSize: 20, lineHeight: 25, fontWeight: '600' as const, letterSpacing: -0.25, color: Colors.textPrimary },
  headline:   { fontSize: 16, lineHeight: 21, fontWeight: '600' as const, color: Colors.textPrimary },
  body:       { fontSize: 15, lineHeight: 21, fontWeight: '400' as const, color: Colors.textPrimary },
  callout:    { fontSize: 14, lineHeight: 19, fontWeight: '400' as const, color: Colors.textPrimary },
  subhead:    { fontSize: 13, lineHeight: 18, fontWeight: '500' as const, color: Colors.textMuted },
  footnote:   { fontSize: 12, lineHeight: 16, fontWeight: '400' as const, color: Colors.textMuted },
  caption:    { fontSize: 11, lineHeight: 14, fontWeight: '500' as const, color: Colors.textMuted },
};

/** 4-pt grid, finer than Spacing (which keeps its names for existing screens). */
export const Grid = { s1: 4, s2: 8, s3: 12, s4: 16, s5: 20, s6: 24, s8: 32, s12: 48, s16: 64 };

/** Minimum comfortable touch target (Apple 44 pt / Android 48 dp). */
export const Hit = { min: 44, slop: { top: 6, bottom: 6, left: 6, right: 6 } };

/** Depth on a dark UI comes mostly from lighter surfaces and a hairline highlight; the shadow is soft and low-opacity. */
export const Elevation = {
  none: {},
  sm: { shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  md: { shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  lg: { shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 32, shadowOffset: { width: 0, height: 14 }, elevation: 12 },
};

/** Smooth ("continuous", squircle-like) corners on iOS; ignored where unsupported. Spread into a style next to borderRadius. */
export const Squircle = { borderCurve: 'continuous' as const };
