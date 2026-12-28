# Ideas (owner: A1). Build order: highest impact/effort first.

Gap check: each idea's search terms were grepped in 872 local source files; a match is listed in "check", and "no match" is a search result, not proof of absence.

Build first: IDEA-003, IDEA-009, IDEA-013, IDEA-048, IDEA-050, IDEA-011, IDEA-047, IDEA-007, IDEA-012, IDEA-015, IDEA-018, IDEA-022, IDEA-024, IDEA-025, IDEA-027, IDEA-033, IDEA-034, IDEA-036, IDEA-041, IDEA-035, IDEA-045, IDEA-049, IDEA-031, IDEA-044, IDEA-008, IDEA-019, IDEA-021, IDEA-028, IDEA-030, IDEA-039, IDEA-043, IDEA-001, IDEA-010, IDEA-020, IDEA-038, IDEA-042, IDEA-037, IDEA-023

## money core
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-001 | 1 | My month starts on payday, not the 1st | user sets a start day 1-28; budget totals and resets follow it | 4 | 3 | Every month filter must change together or totals disagree | no match |
| IDEA-002 | 1 | The app does not know what is in my bank today | one opening balance per account; "money left" = balance plus income minus spend | 4 | 3 | A stale balance misleads; show its date | reviewed: matches are a statement's own opening balance |
| IDEA-003 | 1 | The same expense gets typed twice | adding a same amount, category and day asks "add again?" | 3 | 1 | Two real identical fares are common; never block | no match |
| IDEA-004 | 1 | I lend money and forget it | record lent or borrowed with person and date; open total shown | 3 | 2 | Names of others are personal data; keep on device | reviewed: unrelated text |
| IDEA-005 | 1 | I cannot tell which week will run short | 30-day list of known inflows and outflows with the lowest point marked | 4 | 3 | Only known items; label it as not a forecast | reviewed: debt tool only |

## calculators
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-006 | 2 | I type the same salary and age into every calculator | "use my numbers" fills from profile, editable, never automatic | 4 | 2 | Wrong profile gives wrong results silently; show the source | reviewed: Arya prompt on mobile, not calculator prefill |
| IDEA-007 | 2 | Typing 500000 is error-prone | inputs accept 5,00,000, 5L and 1.2cr and show the parsed value | 4 | 2 | L and cr misparse is costly; test hard | no match |
| IDEA-008 | 2 | I lose yesterday's result | last 5 runs per calculator, on device, one tap to restore | 3 | 2 | Stores income; honour the vault and erase | no match |
| IDEA-009 | 2 | I use the same few calculators | pin up to 8; pinned appear first in the list and search | 3 | 1 | Little value if Command Hub already shows recents | no match |
| IDEA-010 | 2 | I do not trust a number I cannot check | "show the working": formula with my figures substituted | 4 | 3 | A formula copy can drift from the code; generate from one source | no match |

## trackers
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-011 | 3 | My family would not know the nominee | nominee field on holdings and policies, plus a list of those missing one | 5 | 2 | Never imply it is a legal nomination | no match |
| IDEA-012 | 3 | Entries go stale and totals look current | "updated N days ago" and a filter for over 90 days | 4 | 2 | Too many warnings get ignored | no match |
| IDEA-013 | 3 | I cannot find the paperwork | per asset note where the document is kept, no file upload | 3 | 1 | A text note can hold secrets; warn | no match |
| IDEA-014 | 3 | Net worth moved and I cannot tell why | month-on-month change split by asset type, from the existing `finos_networth_history` snapshots | 4 | 2 | Old snapshots may lack a breakdown; say so | history exists (`js/finos-net-worth.js`); add the breakdown only |
| IDEA-015 | 3 | My emergency money is spread out | tag entries as emergency fund; total shown in months of expense | 4 | 2 | Counting locked money overstates it; ask liquidity | no match |

## portfolio
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-016 | 4 | A split or bonus makes my holding wrong | enter ratio and date; quantity and cost adjust, reversible | 4 | 3 | Wrong date corrupts tax lots; preview first | reviewed: intent words only |
| IDEA-017 | 4 | I do not know if I beat the index | compare my dated flows with the same flows in an index series I import | 3 | 4 | Needs real index data; never invent it | reviewed: article text only |
| IDEA-018 | 4 | Fund fees are invisible | enter expense ratio; show yearly rupee cost and 10-year drag | 4 | 2 | A projection, not a promise; show assumption | no match |
| IDEA-019 | 4 | I want to know when a price I care about is reached | local target price; shown when fresh quotes arrive, no push promise | 3 | 2 | Stale quotes must not trigger | no match |
| IDEA-020 | 4 | Which goal does this investment serve | tag holding to a goal; goal shows tagged value | 4 | 3 | Double counting across goals; cap at 100% | no match |

## trade journal
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-021 | 5 | I trade differently when upset | one-tap mood before entry; report results by mood | 3 | 2 | Small samples mislead; hide under 20 trades | no match |
| IDEA-022 | 5 | I break my own rules and forget | user writes rules; tick broken ones per trade; count by rule | 4 | 2 | Self-report is partial; say so | no match |
| IDEA-023 | 5 | I cannot see why I entered | attach a chart screenshot stored on device | 2 | 3 | Fills storage fast; cap size and warn | no match |
| IDEA-024 | 5 | One bad week wipes a month | monthly loss limit; reaching it shows a cool-off note, no blocking | 4 | 2 | Must not read as advice | no match |
| IDEA-025 | 5 | Small trades lose to charges | before saving, show the move needed to cover charges | 4 | 2 | Charge rates change; show their date | no match |

## Arya
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-026 | 6 | I cannot tell what a reply was based on | each reply lists the figures of mine it used | 5 | 3 | Listing must come from the request, not the model | reviewed: reels transparency only; chat replies lack it |
| IDEA-027 | 6 | A wrong answer stays wrong silently | flag a reply; saved on device with redaction, exportable | 4 | 2 | Redaction can miss names; show before export | no match |
| IDEA-028 | 6 | No answer when I am offline | clear offline message plus links to the matching tool | 3 | 2 | Must not look like a generated reply | no match |
| IDEA-029 | 6 | I cannot keep a useful conversation | export the chat as text after a preview | 2 | 1 | Exports contain money data; warn | partly exists: `chatbot/qft-engine.js:672`; add to the Arya panel only |
| IDEA-030 | 6 | I want Hindi just for this chat | language switch in the panel, independent of the app | 3 | 2 | Model Hindi quality is unreviewed | no match |

## auth, privacy
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-031 | 7 | A new device might overwrite my data | before restore, show counts per data type on both sides | 5 | 3 | Counts can match while values differ; show dates | no match |
| IDEA-032 | 7 | I want some data to stay on this phone | per data type sync switch, default off for sensitive types | 4 | 3 | A switched-off type must also stop existing uploads | reviewed: reels privacy text only |
| IDEA-033 | 7 | I signed in on a shared computer | "sign out everywhere" with confirmation | 4 | 2 | Depends on the live auth project | no match |
| IDEA-034 | 7 | I cannot tell what left my device | per page line naming the services it contacts, from FLOWS | 4 | 2 | Must be generated or it will lie | no match |
| IDEA-035 | 7 | I forget which email I used | sign-in screen remembers a masked address, removable | 2 | 1 | Reveals identity on shared devices; default off | no match |

## mobile
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-036 | 8 | Adding an expense takes too many taps | long-press the app icon: Add expense | 4 | 2 | Needs a new native module and build | no match |
| IDEA-037 | 8 | I want today's number without opening the app | home-screen widget showing safe-to-spend, hidden option | 3 | 4 | Money on the home screen is exposed | no match |
| IDEA-038 | 8 | My bank statement is in another app | share a CSV to FIN-OS from the share sheet into import preview | 4 | 3 | Untrusted files; reuse the import checks | no match |
| IDEA-039 | 8 | I cannot tell if I am seeing saved or live data | one consistent "saved on this phone" or "as of" label | 3 | 2 | Label noise; only on data screens | no match |
| IDEA-040 | 8 | A full phone silently loses entries | detect failed writes and say so with an export button | 5 | 2 | Must be tested by forcing failures | reviewed: match is the web store; mobile write failures not yet checked |

## learn and reels
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-041 | 9 | I cannot find the reel I half remember | search reels by words, on device | 4 | 2 | Hindi and Hinglish spelling varies | no match |
| IDEA-042 | 9 | I have no network on the commute | save one topic for offline with its size shown | 3 | 3 | Audio size; wifi-only default | no match |
| IDEA-043 | 9 | I keep missing the same question | wrong answers come back later until right twice | 3 | 2 | Can feel like a test; allow skip | no match |
| IDEA-044 | 9 | I cannot check where a claim comes from | each money claim card links its source | 5 | 3 | Needs human-checked sources; never generate them | no match |
| IDEA-045 | 9 | A streak makes me feel bad when I miss | show days learned this month instead of a breakable streak | 2 | 1 | Removes a motivator some want | no match |

## platform
| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-046 | 10 | A page shows old figures after another tab changes them | open pages refresh or say "changed in another tab" without losing typed input | 4 | 3 | Refreshing mid-typing loses input | partly exists: `js/finos-store.js:108` emits remote changes; audit which pages listen |
| IDEA-047 | 10 | Saving fails and I am not told | a visible message with what failed and an export button | 5 | 1 | Some writes bypass the store | partly exists: `js/finos-store.js:131` only logs to the console |
| IDEA-048 | 10 | A dead link leaves me stranded | 404 page offers tool search and recent pages | 3 | 1 | Small gain | no match |
| IDEA-049 | 10 | Keyboard users cannot discover shortcuts | press ? to list shortcuts; closes with Escape | 2 | 1 | Must not fire while typing | no match |
| IDEA-050 | 10 | I am asked to install before I see value | offer install only after a second useful visit, once | 3 | 1 | Browser controls the prompt | no match |

## Second set (IDEA-051…070)
Top ten for A2 are marked ★ (no text match, best impact for effort).

| ID | Area | User problem | Acceptance | Impact | Effort | Red team | Check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-051 ★ | 1 | I cannot find an old expense | search the expense list by note, category and amount | 4 | 2 | Huge lists lag; page them | no match |
| IDEA-052 | 1 | Cash and UPI look the same | payment method on each expense and a total per method | 3 | 2 | One more field slows entry; optional | verify first: js/investor-profile.js |
| IDEA-053 | 2 | I do not know which calculator answers my question | five plain questions that open the right calculator | 4 | 2 | Wrong routing wastes trust; keep it short | verify first: js/usage-tracker.js |
| IDEA-054 | 2 | I cannot tell if a result is good or bad | one plain line under the result saying what it means for my numbers | 4 | 3 | Must not read as advice | verify first: html/news.html, html/financial-being.html |
| IDEA-055 | 3 | I forget when a policy renews | renewal date per policy with a calendar item | 5 | 2 | Duplicates reminders; reuse them | verify first: js/finos-calendar.js, js/finos-subscriptions.js |
| IDEA-056 ★ | 3 | A tracker entry I deleted is gone for good | a 30-day bin with restore | 4 | 3 | Bin must obey "erase everything" | no match |
| IDEA-057 ★ | 4 | I cannot see my cost against current value by year | invested against value per purchase year | 3 | 2 | Needs dated buys | no match |
| IDEA-058 ★ | 4 | Prices failed to load and I cannot tell | one banner naming which symbols are stale | 4 | 2 | Banner fatigue | no match |
| IDEA-059 ★ | 5 | I cannot compare strategies | group results by a tag I chose | 3 | 2 | Small samples | no match |
| IDEA-060 ★ | 6 | Arya answers in long blocks | a "shorter" button that asks for three lines | 3 | 1 | Costs another request | no match |
| IDEA-061 ★ | 6 | I retype the same questions | save up to five of my own prompts | 3 | 1 | Stores personal text | no match |
| IDEA-062 | 7 | I cannot tell if sync worked | last successful sync time and a retry | 5 | 2 | A stale time misleads; show failures | verify first: js/finos-aa.js, mobile/app/settings.tsx |
| IDEA-063 ★ | 7 | I do not know my data is only on this device | a one-time plain note before the first entry | 5 | 1 | Show once only | no match |
| IDEA-064 | 8 | The app forgets where I was | reopen the last screen after being killed | 3 | 2 | Never skip the lock | verify first: mobile/app/_layout.tsx |
| IDEA-065 ★ | 8 | I want to check something with one hand | primary actions within thumb reach on small phones | 3 | 3 | Needs device checks | no match |
| IDEA-066 ★ | 9 | I cannot tell how long a topic takes | minutes shown per topic from reel lengths | 2 | 1 | Estimate only | no match |
| IDEA-067 | 9 | Hindi terms are unfamiliar | tap a term to see the English word | 3 | 2 | Needs a reviewed glossary | verify first: mobile/lib/reels/hindi-lint.ts, mobile/lib/reels/hindi-glossary.ts |
| IDEA-068 | 10 | A slow page looks broken | a loading state after 400 ms on data pages | 4 | 2 | Flicker on fast loads | verify first: js/finos-async.js, html/trading-brain.html |
| IDEA-069 | 10 | An error leaves a blank page | a friendly fallback with reload and export | 5 | 2 | Must not hide real bugs; log them | verify first: mobile/app/_layout.tsx, mobile/components/ErrorBoundary.tsx |
| IDEA-070 | 10 | I cannot tell which version I have | version and date in Settings for bug reports | 3 | 1 | Must update automatically | verify first: mobile/app/settings.tsx, mobile/app/diagnostics.tsx |
