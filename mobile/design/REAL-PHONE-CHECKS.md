# Checks that need a real phone

The emulator and tests cannot answer these. Use the APK in `mobile/release/`.

| # | Check | Pass when |
|---|-------|-----------|
| 1 | TalkBack through Home, add a transaction, Settings | Every control is announced by name and role |
| 2 | Fingerprint / face unlock, then PIN fallback | Both open the app; five wrong PINs add a wait |
| 3 | Reminders: turn on, close the app, wait for the time | One notification, tapping it opens the right screen |
| 4 | Share sheet: share a card as image | The image arrives intact in WhatsApp |
| 5 | Voice in reels | Audio plays, stops on leaving, respects silent mode |
| 6 | Haptics on buttons | Felt, not buzzing |
| 7 | Scroll reels and a long transaction list on a mid-range phone | No visible stutter |
| 8 | Aeroplane mode on Markets, Funds, Arya | A plain offline message within 15 seconds |
| 9 | Outdoor readability, light and dark | Small grey text still readable |
| 10 | Largest system font and display size | Nothing clipped on Home, tracker forms, tab bar |
| 11 | Backup on phone, restore on the website, and the reverse | Same figures both ways |
| 12 | Upgrade install over the previous APK | Data still there, no sign-out |
