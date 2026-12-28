# FIN-OS design rules: "Scoreboard" (chosen by the owner, 25 Dec 2026)

Source of truth for the restyle. Code: `css/scoreboard.css`, loaded after the other shared sheets.

## Idea
The user's number is the hero. One lime block per screen, one obvious action, ranked next moves.

## Colour roles
| Role | Dark | Light |
|---|---|---|
| Page | #040A1B | #F2F4FC |
| Card | #101B3B | #FFFFFF |
| Raised / track | #17244A | #E5E9F8 |
| Text | #EAF0FF | #06122B |
| Muted text | #96ACDC | #46527A |
| Link and data blue | #7A9CFF | #2F55D4 |
| Lime surface (hero, main action) | #B6FF3B with #06122B text | same |
| Good / warn / bad | #4ADE80 / #FBBF24 / #F87171 | #166534 / #8A5300 / #B02525 |

Lime is a surface, never text on a light page. No gradients on buttons or text. No glow.

## Type
Manrope (500, 700, 800) and JetBrains Mono for figures. Page titles 800, tight tracking.
Uppercase micro-labels are removed; labels are sentence case.

## Shape and depth
Radius: controls 16, cards 22, hero 32. Cards are flat fills with no border or shadow.
Never a card inside a card with the same fill.

## Components
- Main button: lime, navy text, 4 px solid lower edge, moves down when pressed. At least 48 px high.
- Second button: raised fill, no border.
- Field: raised fill, 2 px edge visible at 3:1, focus ring blue 3 px.
- Phone navigation: five tabs; the current one is lime.
- Desktop navigation: rail; the current item is a filled pill.

## Motion
One entrance (420 ms, ease-out) and press feedback. Nothing loops. Reduced motion removes both.

## Not to do
Emoji as icons in new or rebuilt parts, hype words, invented numbers, demo figures without "Demo data".
