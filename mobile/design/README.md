# Mobile restyle, 25 Dec 2026: "Scoreboard"

Same direction the owner picked for the website (design/concepts in the web folder): navy, lime, a score block on Home, chunky buttons.

| What | Where |
|---|---|
| Palette, radii, button ledge, fonts | constants/theme.ts (key `cyan` is now the lime primary tint) |
| Light theme mapping; Brand lime is pass-through | lib/themeCore.ts |
| Manrope by weight, JetBrains Mono for big figures | lib/theme.ts `withFont`, loaded in app/_layout.tsx |
| Home score block | components/ScoreHero.tsx |
| Emoji names drawn as line icons | components/ui/Glyph.tsx |

Fonts: @expo-google-fonts/manrope 0.4.x and jetbrains-mono 0.4.x (font licence OFL; package code MIT). Approved by the owner 25 Dec 2026.

Not restyled by hand: reels screens, emoji inside sentences and Markets tiles, ALL-CAPS section strings (they are Hindi lookup keys).

Undo: `tar -xzf design/archive/pre-restyle-2026-12-25.tar.gz` from mobile/ (restores app, components, constants, hooks, lib, app.json, package.json as they were; it also undoes other edits made to those folders after 18:19 that day, so check for those first). New files to delete: components/ScoreHero.tsx, components/ui/Glyph.tsx. Icon and splash art, their generator, app.json colours: design/archive/pre-restyle-assets.tar.gz.

App icon and splash: same mark, recoloured to navy, lime and blue (`python3 scripts/release-assets.py`).

Checked (web export, 375 px): Home dark and light, SIP calculator, Arya, Portfolio, Markets, Track, Settings, All tools, Welcome. tsc clean; tests passed across the runs.
Not checked: a phone or emulator, a new APK build, Hindi on screen, large text, light theme beyond Home.

Phone fix (27 Dec): React Native 0.86 ignores `.render` hooks, so light theme, the 44 px touch targets, the text-size cap and the new fonts reached only the web build. `lib/theme.ts` now replaces the core components on phones too (`Animated.View`/`Animated.Text` are still not covered).
Reels stay dark in light theme (`DarkOnly` in `lib/theme.ts`).
Leading emoji are drawn as line icons by `IconText` (`components/ui/Glyph.tsx`); Hindi keys keep their emoji.
Contrast: every text colour is at least 4.5:1 on its surfaces in both themes, except blue `#4F7CFF` on `surfaceAlt` (4.34), so use `purpleInk` for text there.

APK preview (27 Dec, rebuilt 22:12 with the home-loan port): `release/FIN-OS-restyle-preview-arm64.apk` (arm64, release key, still 1.4.2). Checked on the emulator: Home, Transactions, Settings, Arya, Portfolio, Reels, in Hindi, dark and light.
Phone-only theme gaps fixed: `Tap` (animated), `KeyboardAvoidingView`, `FlatList`, the collapsing tracker header and `Skeleton`. Any new `Animated.View`/`Animated.createAnimatedComponent` layer with theme colours needs `useThemed()`.
Content line references were refreshed for today's website edits (no text changed); undo: `design/archive/pre-content-refresh.tar.gz`.
Home-loan maths ported (27 Dec): the last EMI clears rounding and months saved compare against the rounded-EMI schedule, matching today's `js/finos-home-loan.js`.

28 Dec: Hide amounts (Settings and Home), undo on delete, split bills, more Hindi. Real-phone checks: `REAL-PHONE-CHECKS.md`.
