# DOC-22 Code map by area
Version: 1.0   Date: 2026-12-27   Status: DRAFT
Owner: documentation   Reader: builder   Answers: where does each product area live
Classification: internal
Source of truth: the file tree
Current as of: bef42083, 2026-12-27 (working tree, including uncommitted files)

The ten areas used by [the five-agent brief](../../planning/agents/BRIEF.md). Ideas for them are in [IDEAS](../../planning/agents/IDEAS.md). Up to five file names are shown for each pattern.

## Money core
| Where | Files |
| --- | --- |
| `js/finos-budget*.js` | 2: `finos-budget-ui.js`, `finos-budget.js` |
| `js/finos-store.js` | 1 |
| `js/finos-statement-import.js` | 1 |
| `js/finos-money-score.js` | 1 |
| `html/dashboard.html` | 1 |
| `html/money-score.html` | 1 |
| `html/import-statement.html` | 1 |

## Calculators and tax
| Where | Files |
| --- | --- |
| `calculators/*/` | 9: `banking & fixed income`, `core-thinking`, `desi reality check`, `financial health`, `investment & wealth` |
| `js/finos-taxcore.js` | 1 |
| `js/finos-taxdates.js` | 1 |
| `js/tax.js` | 1 |

## Command Hub trackers
| Where | Files |
| --- | --- |
| `js/finos-*tracker*.js` | 8: `finos-crypto-tracker.js`, `finos-epf-tracker.js`, `finos-fd-tracker.js`, `finos-gold-tracker.js`, `finos-nps-tracker.js` |
| `js/finos-subscriptions.js` | 1 |
| `js/finos-net-worth.js` | 1 |

## Portfolio tools
| Where | Files |
| --- | --- |
| `Porfolio Analyser/*.py` | 1 |
| `Porfolio Analyser/*.html` | 2: `portfolio-analyser-v10.html`, `portfolio-analyser-v9.html` |
| `js/finos-portfolio-import.js` | 1 |

## Trade journal
| Where | Files |
| --- | --- |
| `TradeJournal/*.html` | 3: `index.html`, `landing.html`, `test-nav.html` |
| `TradeJournal/*.sql` | 1 |
| `html/trad*.html` | 5: `trader-roadmap.html`, `trading-brain.html`, `trading-coach.html`, `trading-simulator.html`, `traditional-roadmap.html` |

## Arya
| Where | Files |
| --- | --- |
| `js/arya-*.js` | 9: `arya-ai.js`, `arya-guardrails.js`, `arya-lazy.js`, `arya-life-events.js`, `arya-memory.js` |
| `js/finos-widget.js` | 1 |
| `api/chat.js` | 1 |
| `voiceagent/*.py` | 2: `agent.py`, `security_policy.py` |
| `services/arya-ai/*.py` | 7: `auth.py`, `config.py`, `netguard.py`, `ratelimit.py`, `secmw.py` |

## Auth, sync, privacy
| Where | Files |
| --- | --- |
| `js/auth.js` | 1 |
| `js/guard.js` | 1 |
| `js/finos-vault*.js` | 2: `finos-vault-boot.js`, `finos-vault.js` |
| `js/finos-privacy.js` | 1 |
| `supabase/*.sql` | 7: `core_tables.sql`, `delete_account.sql`, `holdings.sql`, `other_tables_rls.sql`, `profiles_rls.sql` |

## Mobile app
| Where | Files |
| --- | --- |
| `mobile/app/*/` | 13: `(tabs)`, `arya`, `funds`, `insurance`, `journal` |
| `mobile/lib/*.ts` | 197: `actions.ts`, `alerts.ts`, `alertsStorage.ts`, `appInfo.ts`, `appLock.ts` |

## Learn and reels
| Where | Files |
| --- | --- |
| `mobile/lib/reels/*.ts` | 94: `act-more.ts`, `aryaLink.ts`, `ask.ts`, `beats.ts`, `calmstop.ts` |
| `mobile/content/learn/` | 1 |
| `html/learn-*.html` | 15: `learn-analysis.html`, `learn-commodity.html`, `learn-crypto.html`, `learn-debt.html`, `learn-equity.html` |

## Platform
| Where | Files |
| --- | --- |
| `services/*/` | 7: `alerts`, `arya-ai`, `document-ai`, `gateway`, `market-intelligence` |
| `sw.js` | 1 |
| `js/pwa-init.js` | 1 |
| `vercel.json` | 1 |
| `tests/static_audit.py` | 1 |
| `.github/workflows/*.yml` | 2: `ci.yml`, `probe.yml` |

## Document control
| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 1.0 | 2026-12-27 | documentation engineer | First map |
