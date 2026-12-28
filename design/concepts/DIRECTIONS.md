# FIN-OS restyle: brief and three directions (25 Dec 2026)

Status: waiting for the owner's pick. No live page or stylesheet has been changed.

## Brief (assumed where not told)
1. Product: a money app for young Indians that turns their own numbers into a next step.
2. Character: direct, upbeat, honest. No hype.
3. World: salary day, UPI, passbook, score.
4. Key moments: first Money Score; seeing the next move; seeing money grow over years.
5. Signature: depends on the direction below.

Visitor: a young earner on a mid-range phone. Main action: get the Money Score, then take the first move.
Job: restyle of an existing site (M8), large.

## What is wrong today (seen at 390 and 1440 px: landing, home, dashboard, calculators, tracker)
- A reminder toast covers the greeting on phone Home; the Face ID prompt covers the Tools heading.
- Search, bell and theme buttons sit in their own loose row under the greeting.
- Two floating buttons plus the tab bar cover content on phone; desktop has floating buttons over content too.
- Emoji are used as icons throughout.
- Phone tabs and desktop sidebar do not offer the same places.
- Dashboard shows four dashes before there is data.
- Calculators is a long stack of cards inside cards.
- The landing page is navy and lime; the app behind it is grey-black and blue. They look like two products.
- On the phone landing page the chart runs behind the second button.

## References (phone width, first screen and one scroll)
| Site | Take | Leave |
|---|---|---|
| copilot.money | One plain sentence about your money, then the product itself | Pale gradient, "New" pill |
| jupiter.money | Indian money moments, rupee-first | Cashback noise, stock photo |
| cred.club | Confidence, one idea per screen | Exclusive tone, very dark low-contrast filler |
| linear.app | Quiet density, hairlines, keyboard feel | Built for desks |
| duolingo.com | One chunky button, pressable feel, friendly progress | Mascots |

## Directions (Home screen; `python3 build.py`; demo data)
| | A. Scoreboard | B. Ledger | C. Command |
|---|---|---|---|
| Idea | Your score is the home screen | Your money, explained like a note | Ask or jump, then scan |
| Signature | Six-bar score meter on a lime block | Highlighted sentence and passbook figures | Ask bar with question chips |
| Type | Manrope 800, huge mono numeral | Manrope 800 headlines, ruled tables | Manrope 700, small and tight |
| Colour roles | Lime is the hero surface, navy ink | Light paper, ink, lime as highlighter | Deep navy, hairlines, lime only for the action |
| Layout | Hero, ranked moves, pillars | One column, ruled | Dense tiles and lists |
| Motion | Pressable button, one entrance | Entrance only | Feedback on touch only |
| Main risk | Loud; tool pages have no score to show | Can read like an article | Least Gen-Z; asks the user to know what to ask |

Recommendation: **A**. It matches the new landing page, gives one obvious action and is the most distinct.
What would change it: if most visits are for calculators and trackers rather than the score, choose C.
Whichever is picked gets both a dark and a light theme.

## Checked
axe: 0 violations; no sideways scroll at 320 px; targets at least 44 px high. Not checked: real phones, the other theme.
