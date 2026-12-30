# FIN-OS blueprint
As of 2026-12-23. Owns HOW. Deep detail stays in `docs/` (linked, not copied). Prior decisions D-01..D-06, assumptions A-01..02: `docs/DECISIONS.md`; new ones here start at 101.

## 1. Scope boundary
In: static web/PWA (Vercel), sideload Android APK, `api/chat.js`, Supabase. Out of the public release: local Python services, Ollama, voice agent, SML guard: run on the owner's machine only.

## 2. Architecture
```mermaid
flowchart LR
 user[User] --> fin[FIN-OS]
 fin --> sb[(Supabase auth+DB)]
 fin --> or[OpenRouter LLM]
 fin --> md[Market data: CoinGecko, Yahoo, public relays]
```
```mermaid
flowchart LR
 subgraph dev[User device: trusted for own data]
  web[Web/PWA html css js] --- ls[(localStorage + vault)]
  app[Expo app mobile/] --- as[(device store)]
 end
 subgraph host[Vercel: public]
  static[Static files]
  edge[api/chat.js edge]
 end
 subgraph local[Owner machine only]
  svc[services/* + voiceagent] --> ol[Ollama / Qdrant]
 end
 web --> static
 web --> edge --> or[OpenRouter]
 app --> edge
 web & app -- user JWT + RLS --> sb[(Supabase)]
 web -. localhost .-> svc
```
L3, release-relevant:
| Component | Responsibility | Trust rule |
|---|---|---|
| `js/finos-context.js`, `finos-facts.js` | one income/expense truth | read-only |
| `js/finos-money-score.js`* + trackers | score, next move, actions | on device |
| `js/finos-privacy.js` | registry of outbound flows, consent | new host must be registered (test enforces) |
| `js/finos-actions.js` (new, T-102) | count money actions | no amounts, no PII |
| `api/chat.js` | LLM proxy | untrusted input; key server-side |
| `supabase/*.sql` | schema + RLS | RLS is the only row guard |
| `js/sml/*` | number checker | fail-open |

\* filename [A]; confirm in T-102. Full component map: `docs/architecture/ARCHITECTURE.md`.

## 3. Stack
| Choice | Why | Rejected |
|---|---|---|
| Vanilla HTML/JS, no build | exists, 125 pages [F] | framework rewrite: no user gain, >8 weeks |
| Vercel static + edge | free, live | own server: ops load |
| Supabase | auth+RLS+SQL, already integrated | Firebase: migration; own API: hosting parked |
| Expo SDK 57 | done in code | native ×2: 2× effort |
| OpenRouter, `gemini-2.5-flash-lite` | D-06 | local LLM for public: needs hosting |

## 4. Data
```mermaid
erDiagram
 auth_users ||--o| profiles : id
 auth_users ||--o{ transactions : user_id
 auth_users ||--o{ goals : user_id
 auth_users ||--o{ budgets : user_id
 auth_users ||--o{ holdings : user_id
 auth_users ||--o| tracker_snapshot : user_id
 auth_users ||--o{ usage_weekly : "NEW"
```
New: `usage_weekly(user_id uuid fk cascade, iso_week text, actions int, first_session bool, platform text, pk(user_id,iso_week,platform))`. RLS: owner insert/update; no client select of others. Signed-out users are not counted.
Lifecycle: device-first → sync on sign-in → delete via `supabase/delete_account.sql` (cascade + listed tables). `usage_weekly` retention 13 months. Migrations: forward-only SQL files in `supabase/`, run by owner, probe after each. Full schema: `docs/architecture/DATABASE.md`.

## 5. Interfaces
| Contract | Rules [F unless tagged] |
|---|---|
| `POST /api/chat` `{messages,model,stream,max_tokens}` | body ≤64 KiB; ≤30 msgs; ≤8,000 chars each, 24,000 total; 1,024 tokens; 1 model; origin allow-list; 20 req/min/IP per instance |
| errors | `{error,status?}`: 405, 413, 429, 502, 4xx validation |
| T-202 adds | `Authorization: Bearer <supabase jwt>`; 401 without |
| usage write | upsert on pk = idempotent; retries safe |
| sync | `tracker_snapshot` one row per user |
| versioning | additive fields only; breaking change = new path |
Local APIs: `docs/architecture/API_REFERENCE.md`.

## 6. Flows
```mermaid
sequenceDiagram
 participant U as User
 participant C as Client
 participant S as Supabase
 U->>C: money action
 C->>C: save locally (source of truth)
 alt signed in + consent
  C->>S: upsert snapshot, usage_weekly
  S-->>C: ok
 end
 Note over C,S: Fail A: offline/S down → keep local, retry next open
 Note over C,S: Fail B: expired JWT → 401, re-login; never drop local data
```
```mermaid
sequenceDiagram
 participant C as Client
 participant E as api/chat
 participant O as OpenRouter
 C->>E: messages + JWT
 E->>E: origin, auth, rate, size
 E->>O: capped request
 O-->>C: stream
 Note over E,C: Fail A: 429/quota → "try later", calculators unaffected
 Note over E,C: Fail B: upstream 5xx → 502 generic, no upstream body leaked
```

## 7. NFRs (targets [A] until measured)
| Area | Number |
|---|---|
| Page LCP, slow 4G | p50 ≤1.5 s, p95 ≤2.5 s (PRD's 800 ms unmeasured) |
| Chat first token | p50 ≤2 s, p95 ≤5 s |
| Static availability | 99.9%/month |
| Throughput | 10 chat req/s, 1,000 weekly users |
| RPO / RTO (Supabase) | 7 days / 8 h (weekly dump, no paid backups) |
| Cost | ≤ ₹2,000/month; alert at 70% |
| A11y | WCAG 2.1 AA goal; contrast failures ≤29 nodes [F ceiling]; 0 sideways scroll at 375 px |
| JS budget | `tests/perf_budget.json` |

## 8. Security and privacy
Full model: `docs/security/THREAT_MODEL.md` (TH-01..09).
| STRIDE | Top item | Control → task |
|---|---|---|
| Spoofing | TH-07 voice `user_id`; TH-05 alerts | verify JWT → T-201 |
| Tampering | TH-08 local proxy | allow-list [F] |
| Repudiation | consent changes | consent records [F] |
| Info disclosure | TH-01 key, TH-02 source, TH-09 memory DB | T-001..004, T-008 |
| DoS / cost | TH-04 public proxy | T-202 |
| Elevation | TH-03 RLS off | T-005, T-006 |

AuthN Supabase; AuthZ RLS. Secrets: env only; anon key public by design. Input: size/model caps; SSRF guard `services/arya-ai/netguard.py`. Residual: CSP `unsafe-inline` (439 inline blocks, accepted until post-launch, R-008).
PII map: profile (age, income), transactions, goals, budgets, holdings → device + Supabase. Chat text → OpenRouter. Usage counts → Supabase. Law: DPDP Act 2023: notice, consent, erasure, grievance contact [A: counsel confirms, T-205]. No SEBI advice claims (`docs/quality/` claims register).

## 9. AI
| Part | Model | Guardrail | Eval | Budget |
|---|---|---|---|---|
| Public chat | flash-lite | guardrail tests, number checker fail-open | `tests/guardrails.test.js` | 1,024 tokens; month cap in OpenRouter |
| Fallback | rule/calculator answers, "chat unavailable" |||
| Router 0.5.1 | local, shadow | no blocking | sealed v8: recall 347/351, FA 4.85% | out of release |
| Local RAG | local | not public | 95/112 [F] | out of release |

## 10. Delivery
Envs: local → Vercel preview → prod. CI `.github/workflows/ci.yml`; gates after T-107: `npm run check`, node tests, full pytest, mobile test/typecheck/lint, advisory scan. Flags: `AA LIVE_ENABLED=false`, `CONFIG.endpoint=null` pattern. Rollback: web = promote previous Vercel deployment (<5 min) + `npm run stamp` for SW cache; DB = forward fix, else restore dump; APK = relink previous release in `html/download.html`. Runbook: `docs/ops/RELEASE_RUNBOOK.md`. IaC: none (2 managed services; not worth it).

## 11. Observability (T-210)
Scheduled probe every 30 min: home 200, chat 401 unauthenticated, exposure paths 404. Alerts: CI failure email; OpenRouter spend; Supabase quota. Logs: Vercel function logs, no message content. Metrics: WAMA, activation, W4. Traces: none.

## 12. Tests
Commands: `docs/quality/TEST_STRATEGY.md`. Added: deploy-surface test, RLS probe, actions unit tests, chat auth test. Acceptance = each task's check. Load: 10 req/s × 1 min on preview `/api/chat` with stubbed upstream. Chaos: Supabase blocked in Playwright → calculators work. Coverage target: every outbound flow and RLS table has a test.

## 13. Conventions
`docs/ops/CONTRIBUTING.md`; `sml/` rule D-04; backends `services/` D-05. Owner makes all commits. Public files = everything `.vercelignore` doesn't list: new top-level folder needs an ignore decision.

## 14. ADRs
Score 1–5 × weights: risk 0.4, effort (5=least) 0.3, user value 0.3.

**D-101 measure WAMA** (needed: no usage data)
| Option | R | E | V | Σ |
|---|---|---|---|---|
| Own Supabase table, opt-in | 4 | 4 | 4 | **4.0** |
| Third-party analytics | 2 | 5 | 4 | 3.5 |
| Manual beta survey | 5 | 5 | 1 | 3.8 |
Consequence: undercounts opt-outs; new consent copy. Reversible: drop table. Revisit: opt-in <30%.

**D-102 release shape**
| Web/PWA + sideload APK, backends local | 4 | 5 | 3 | **4.0** |
| Host backends | 2 | 1 | 5 | 2.6 |
| Store launch | 3 | 1 | 4 | 2.7 |
Consequence: voice/RAG/live-price depth absent for public users; UI must say so. Extends D-03. Revisit: WAMA ≥100.

**D-103 feature freeze until launch**
| Freeze, fix + measure | 5 | 4 | 3 | **4.1** |
| Freeze web only | 3 | 3 | 3 | 3.0 |
| Keep adding | 1 | 2 | 3 | 1.9 |
Revisit: 2027-02-17.

**D-104 chat quota**
| Require sign-in + firewall rule | 5 | 4 | 3 | **4.1** |
| IP limit only (today) | 2 | 5 | 4 | 3.5 |
| Shared KV counter, anonymous | 4 | 3 | 4 | 3.7 |
Consequence: signed-out users lose cloud chat. Revisit: activation drop attributable to it.

**D-105 redesign vs freeze** (amends D-103; owner decided)
| Option | R | E | V | Σ |
|---|---|---|---|---|
| Park until launch | 5 | 5 | 2 | 4.1 |
| Continue in `wt-design`, merge after launch | 4 | 3 | 4 | **3.7** |
| Merge during release | 1 | 2 | 4 | 2.2 |
Owner chose continue over the higher score. Merge timing [A]: after 2027-02-17. Owner review hours come from the 16 h spare. Revisit: a release milestone slips >20% → park.

**D-106 saved and server text is untrusted** (needed: storage, imports, replies reached innerHTML). Options: escape at every print · neutralise at the reader · framework rewrite. Pick: escape at print, plus neutralise at shared readers where one module prints in dozens of places (Arya panel, market pages). Consequence: `<>` show as look-alikes there. Guard: `tests/injection_sweep.py`. Revisit: with one shared render helper (T-619).

**D-107 derived, not stored, for new money features** (F-001 carry, F-005 pace, F-008 change). Computed from history on read, so re-saves cannot double count. Cost: editing a limit also changes past carry. Revisit if history passes 12 months of use.

**D-108 shareable inputs live after `#`** (F-011): never sent to a server; numbers only, bounded by field max.

**D-109 M0 exit moves to 01-06** (owner, 2026-12-28; T-003/T-005 not yet done). Cost (revised 12-29): the site exposes no files; the voice key stays in public git history until rotated. Revisit: 01-06, or at once if `/voiceagent/.finos_key.pem` or `profiles` shows misuse.

## Risks (P×I, 1–5)
| ID | Risk | P×I | Mitigation | Owner | Trigger |
|---|---|---|---|---|---|
| R-001 | [F] key, source, SQL live now; may be copied | 5×4=20 | rotate, don't only hide | owner | now |
| R-002 | [F] `profiles` readable with public anon key | 5×5=25 | T-005/6 | owner | now |
| R-003 | legal/operator details late | 4×4=16 | start week 1 | owner | none by 01-13 |
| R-004 | founder bus factor 1 / 10 h | 3×4=12 | agent-ready tasks, buffer | owner | 2 weeks <6 h |
| R-005 | breadth: 125 pages unverified on phones | 4×3=12 | test 5 core flows first | builder | >10 P1 defects |
| R-006 | wrong tax figure harms user | 3×4=12 | CA check, tax tests | owner | report |
| R-007 | no beta users / no demand | 4×4=16 | recruit from 01-01 | owner | <10 by 01-27 |
| R-008 | XSS via `unsafe-inline` steals local data | 2×4=8 | escaping tests; nonce after launch | builder | XSS found |
| R-009 | uncommitted work lost (repo git calls take minutes [F]) | 3×4=12 | T-007; move repo off synced Desktop [A] | owner | now |
| R-010 | Supabase free project paused | 3×3=9 | probe keeps watch | builder | probe fails |
| R-011 | redesign branch `wt-design` competes with freeze, breaks UI tests late | 3×3=9 | D-105: separate worktree, merge after launch, review hours ≤16 h | owner | milestone slip >20% or early merge |
| R-012 | [F] disk was 99% full (35 GiB free 12-28); iCloud eviction breaks tests and stalls git | 5×3=15 | free ≥30 GB or move repo off synced Desktop | owner | any read timeout |

## Pre-mortem (dead by 2027-06)
"No one returned": no weekly trigger → reminders exist; measure W4 (KR3.4). "Trust broke": leak/wrong tax → R-001/2/6. "Founder stalled": review queues → D-103, fallback T-305. Second-order: sign-in for chat lowers activation (D-104 revisit); freeze idles agents → they take test/defect tasks only.

## Assumptions (falsify in this order)
| ID | Assumption | Falsify by |
|---|---|---|
| A-101 | users want a ranked next move | 5 interviews by 01-20: ≥3 act on one |
| A-102 | ≥20 beta users reachable | 10 committed names by 01-13 |
| A-103 | users accept sign-in + opt-in | beta opt-in ≥50% |
| A-104 | import without SMS is tolerable | ≥30% of beta import or log 3 entries |
| A-105 | counsel affordable in 8 weeks | quote by 01-06 |
| A-106 | ₹2,000/month covers chat | first-month bill |
| A-107 | iPhone served by Safari PWA | T-301 |

## Open questions (owner; due)
Operator legal name (01-06) · counsel or self-publish with risk (01-06) · Vercel Hobby terms once revenue (03-31) · keep public relays in CSP (01-27).

**Glossary:** RLS row-level security · WAMA weekly active money-action users · TH threat · PWA installable web app · SML small on-device models.

### Risk additions (2026-12-27, from agents/BUGS.md and reviews)
| ID | Risk | P×I | Mitigation | Owner | Trigger |
|---|---|---|---|---|---|
| R-015 | voice page and service share a folder; secrets served locally (A3-003) | 3×5=15 | split folders before any deploy | owner | deploy |
| R-013 | page-weight budget exceeded (A3-018: dashboard 718/696 KB, sip 294/270) after 35+ features | 4×3=12 | lazy-load; do not raise budget | builder | gate run |
| R-014 | ≥5 sessions on one uncommitted tree; a bad write is unrecoverable | 4×5=20 | commit now (owner) | owner | any conflict |
| R-016 | [R] pre-mortem: tree lost or never committed; ~100 features unreviewed by any user; launch blocked on owner tasks while agents add scope | 4×5=20 | commit, then freeze features at M2 entry; 5 real users before 01-27 | owner | no commit by 01-06 |
