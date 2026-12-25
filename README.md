# FIN•OS — Financial Operating System

> A personal finance platform for India.  
> Education · Intelligence · Voice AI · Calculators · Markets · Tracking — all in one place.

**Current counts and test results:** [docs/STATE.md](docs/STATE.md). **Index:** [docs/README.md](docs/README.md).

**Last updated:** November 19, 2026 — app 1.4.1 (`html/download.html`): recorded voice for every live reel in English and Hindi (also on the web feed, off by default), a learning loop (spaced review, Quick review, weekly money review), a phone design system v2 with press feedback, large-text and reduced-motion support, Hindi on Android, 179 live reels and 90 drafts held behind the review gate; `rag-engine` scores the relevant window of each chunk, guarantees a person's own chunk on first-person questions and has `POST /api/route` (SML router, shadow mode, off by default); `sml/` holds router 0.5.1 (default), sealed test sets and the verifier study. Tests on this date: mobile 1,655 pass, site 592 pass, `tsc` clean. Page and calculator counts below were last measured on October 22. **Previous update, October 22, 2026 —** Money Reels (short animated money lessons in English and Hindi: in the app as the Reels tab with read-aloud voice, share as image and a personal ranker, and on the web at `html/reels.html`); the Android app is on Expo SDK 57 with release APKs offered at `html/download.html`; tracker and security hardening across web, phone and backends; `sml/` holds the first intent-router dataset and training scripts. The page, stylesheet, script and documentation counts below were re-measured on this date; the other figures and the older feature notes are as of October 1. **Previous update, October 1, 2026 —** Sitewide JS runtime-error sweep across all 117 `html/` pages + all 88 calculators (10 real bugs found and fixed, including a systemic voice-widget path bug affecting all calculator pages); sidebar nav simplified (Goals/Household removed); `track-finances.html` reorganized from a flat 33-card grid into 9 labeled categories. Previous: Arya AI Sidebar Panel v4.0 (`js/arya-sidebar-panel.js`, 7,945 lines) — 8-tab system (💬 Chat · 🗺️ Plan · 🧠 Map · 🌅 Life · 📊 Pulse · 📅 Cal · 🇮🇳 India · 🤖 Agent) embedded on 113 pages; `arya-roadmap.js` self-contained visual engine (990 lines, `injectStyles()`, pan/zoom SVG mindmap, life-journey timeline with Unsplash cards); `roadmap.html` rebuilt as interactive 3-view page. Portfolio.AI v10 (22,570 lines). Voice agent: ws://127.0.0.1:8765.

---

## Documentation

**Product & Process**

| Doc | What it covers |
|---|---|
| [PRD.md](docs/requirements/PRD.md) | Product requirements — goals, user personas, feature list, milestones |
| [FRD.md](docs/requirements/FRD.md) | Functional requirements — every module's behaviour, acceptance criteria |
| [TRD.md](docs/requirements/TRD.md) | Technical requirements — stack specs, performance budgets, security, integrations |
| [SOP.md](docs/requirements/SOP.md) | Standard operating procedures — deploy, debug, incidents, onboarding |
| [BRD.md](docs/requirements/BRD.md) | Business requirements — goals, stakeholders, KPIs, constraints |
| [MRD.md](docs/requirements/MRD.md) | Market requirements — market problem, segments, competitive landscape |
| [CRD.md](docs/requirements/CRD.md) | Customer requirements — customer needs traced to implementing modules |
| [DRD.md](docs/requirements/DRD.md) | Design requirements — tokens, themes, hover system, accessibility, new-page checklist |
| [ARD.md](docs/requirements/ARD.md) | Architecture requirements — hub-and-spoke system, constraints, planned evolution |
| [NFRD.md](docs/requirements/NFRD.md) | Non-functional requirements — performance, security, reliability, compliance |

The six docs added after PRD/FRD/TRD are exports of living Claude Docs; the online copies are linked at the top of each file.

**Apps & Features**

| Doc | What it covers |
|---|---|
| [MOBILE_APP.md](docs/mobile/MOBILE_APP.md) | Expo / React Native app — screens, architecture, web parity, known gaps |
| [REELS.md](docs/reels/REELS.md) | Money Reels — how a reel works, the Reels tab, voice, share image, ranker, web version, accessibility, what is not built |
| [REELS-AUTHORS.md](docs/reels/REELS-AUTHORS.md) | One-page guide to adding or reviewing a reel, and the `npm run reels:check` checklist |
| [REELS-400-PLAN.md](docs/reels/REELS-400-PLAN.md) | Plan and review gate for growing the library; status at the top |
| [RELEASE_RUNBOOK.md](docs/ops/RELEASE_RUNBOOK.md) | Store release steps (EAS) and the local sideload APK path (section 4b) |
| [DEVICE_TEST_CHECKLIST.md](docs/mobile/DEVICE_TEST_CHECKLIST.md) | What to check on a real phone before a release; no results recorded yet |
| [PENDING.md](docs/ops/PENDING.md) | The working list: what needs you, build order, known quirks |
| [UPGRADES_OCT_2026.md](docs/features/UPGRADES_OCT_2026.md) | October 2026 six-stage upgrade pass — what was added, where, what is not done |
| [PREPAY_OFFERS_SUBSCRIPTIONS.md](docs/features/PREPAY_OFFERS_SUBSCRIPTIONS.md) | Prepay-vs-Invest, Job-Offer Comparer and Subscription Tracker — pages, logic modules, tests |

Component READMEs: [mobile/](mobile/README.md) · [services/gateway/](services/gateway/README.md) · [supabase/](supabase/README.md) · [TradeJournal/](TradeJournal/README.md)

**Engineering Reference**

| Doc | What it covers |
|---|---|
| [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | System map, AI pipeline, widget lifecycle, navigation engine, data flows |
| [SETUP.md](docs/ops/SETUP.md) | Local dev setup — voice agent, Portfolio.AI server, all services |
| [VOICE_AGENT.md](docs/architecture/VOICE_AGENT.md) | Voice agent config, ws:// connection, navigation engine, latency tuning |
| [VOICE_AI.md](docs/architecture/VOICE_AI.md) | Voice AI model selection, STT/TTS pipeline |
| [ARYA_AI.md](docs/architecture/ARYA_AI.md) | Arya AI assistant architecture across the site |
| [ARYA_UPGRADES.md](docs/architecture/ARYA_UPGRADES.md) | Arya feature upgrade history |
| [DATABASE.md](docs/architecture/DATABASE.md) | All Supabase tables, RLS policies, migrations, env vars |
| [DEPLOYMENT.md](docs/ops/DEPLOYMENT.md) | Vercel deployment (no git), vercel.json, api/chat.js, checklist |
| [API_REFERENCE.md](docs/architecture/API_REFERENCE.md) | All backend endpoints (Flask, FastAPI, Django, Portfolio.AI) |
| [DJANGO.md](docs/architecture/DJANGO.md) | Django service reference |
| [WEBSOCKET_PROTOCOL.md](docs/architecture/WEBSOCKET_PROTOCOL.md) | Full ws:// message schema between browser and agent.py |
| [CONTRIBUTING.md](docs/ops/CONTRIBUTING.md) | Adding calculators, pages, alert rules, voice intents |

**RAG Engine**

| Doc | What it covers |
|---|---|
| [RAG_SYSTEM.md](docs/rag/RAG_SYSTEM.md) | RAG system overview |
| [RAG_ARCHITECTURE / PHASES](docs/rag/RAG_PHASES.md) | Build phases |
| [RAG_PIPELINE.md](docs/rag/RAG_PIPELINE.md) | Ingestion/retrieval pipeline |
| [RAG_MODELS.md](docs/rag/RAG_MODELS.md) | Embedding/LLM model choices |
| [RAG_KNOWLEDGE_BASE.md](docs/rag/RAG_KNOWLEDGE_BASE.md) | Knowledge base structure |
| [RAG_API.md](docs/rag/RAG_API.md) | RAG service API |
| [RAG_INTEGRATION.md](docs/rag/RAG_INTEGRATION.md) | Integration with the main app |
| [RAG_SETUP.md](docs/rag/RAG_SETUP.md) | Local setup |
| [RAG_HARDWARE.md](docs/rag/RAG_HARDWARE.md) | Hardware/resource requirements |
| [RAG_SECURITY.md](docs/rag/RAG_SECURITY.md) | Security considerations |
| [RAG_EVALUATION.md](docs/rag/RAG_EVALUATION.md) | Evaluation methodology & metrics |

---

## What Is FIN•OS

FIN•OS is a full-stack personal finance operating system built for Indian users. It is not a single app — it is an entire ecosystem of interconnected tools, education modules, market dashboards, AI assistants, and financial calculators running under one roof.

**Platform metrics** (file counts measured December 23, 2026; other rows as of October 1):

| Dimension | Count / Value |
|---|---|
| HTML pages | **127** (125 in `html/` + `index.html` + `login.html`) |
| Financial calculators | **90** across 9 categories |
| CSS stylesheets | **48** (incl. design tokens + interaction system) |
| JavaScript modules | **163** (incl. arya-sidebar-panel.js, arya-roadmap.js) |
| Design tokens (CSS vars) | **100** |
| Light-mode CSS rules | **360** |
| Standalone sub-apps | `voiceagent/` (Python), `News1/` (Vite+Express), `TradeJournal/`, `Porfolio Analyser/` — each with its own dev server, not served statically from this root |
| Python backend services | 9 |
| Supabase tables | 10+ |
| Voice AI WebSocket | `ws://127.0.0.1:8765` (plain, no SSL — local only) |
| Voice AI model | qwen2.5:3b preferred / auto-selected via `_pick_ollama_model()` (Ollama, local) |
| STT | faster-whisper tiny int8 (local, 8 threads) |
| TTS | Edge Neural — en-IN-PrabhatNeural / hi-IN-MadhurNeural |
| Widget coverage | 120 of 127 pages and 76 of 90 calculators (`finos-widget.js?v=10`) |
| Navigation engine | 130+ routes, voice + text navigation |
| Vercel Edge Function | `api/chat.js` — OpenRouter proxy (deployed, `CLOUD_MODE=false`) |
| Portfolio.AI version | **v10** — **22,570 lines**, 10 pages, Arya AI on all pages, QGLP + rich macro context + smart chips, server.py :8766 |

---

## Platform Architecture (Summary)

```
Browser (finos1.vercel.app — HTTPS)
├── 125 `html/` pages + 90 calculators
│
├── css/design-tokens.css    → 100 CSS variables — single source of truth
├── css/interactions.css     → 180+ premium hover effects (zero-fill)
├── css/theme.css            → 360 light-mode override rules
├── css/base.css             → Reset, typography, focus rings
├── css/layout.css           → Sidebar, mobile nav
├── css/components.css       → Shared UI components
│
├── js/theme-init.js         → Anti-FOUC: runs before first CSS paint
├── js/interactions.js       → Inline hover override engine
├── js/ui.js                 → Theme toggle, card entrance, focus tracking
├── js/finos-widget.js?v=10  → AI overlay (120 of 127 pages and 76 of 90 calculators)
│     ├─ preloads iframe 2s after page load (zero-wait on open)
│     ├─ postMessage bridge (finos_user_context / finos_request_context)
│     └─ navigation listener (finos_navigate → window.location.href)
├── js/finos-context.js      → User state collector
├── js/finos-alerts.js       → Real-time alert bell
├── js/finos-health-score.js → Live 0–100 score badge
├── js/arya-sidebar-panel.js → Arya AI sidebar panel (113 pages)
│     ├─ 8-tab system: 💬 Chat | 🗺️ Plan | 🧠 Map | 🌅 Life | 📊 Pulse | 📅 Cal | 🇮🇳 India | 🤖 Agent
│     ├─ switchAryaTab() — lazy-renders visual views on first click
│     ├─ ensureRoadmapEngine() — dynamic <script> injection for arya-roadmap.js
│     └─ AryaSidebar public API: open(), close(), ask(q), clearHistory()
└── js/arya-roadmap.js       → Self-contained visual engine (990 lines)
      ├─ injectStyles() — injects all .rm-* / .mm-* / .tl-* CSS on init
      ├─ renderRoadmap() — DNA-themed step cards with Unsplash images
      ├─ renderMindmap() — pan/zoom SVG (mousedown, wheel, touch)
      └─ renderTimeline() — horizontal life-journey timeline (drag-scroll)
       │
       │  iframe: voiceagent/index.html (same Vercel origin)
       │    ├─ Navigation Engine: FINOS_PAGES[130+] + detectNavIntent()
       │    └─ WS_URL: ws://127.0.0.1:8765 (plain, no SSL)
       │
       │  ws://127.0.0.1:8765  (plain WebSocket — no SSL)
       ▼
Local Python services (9 total)
├── voiceagent/agent.py      → faster-whisper tiny + qwen2.5:3b + edge-tts
│     ├─ WS_HOST: "127.0.0.1", WS_PORT: 8765 (plain ws://)
│     ├─ HISTORY_TURNS: 10, num_ctx: 8192, num_predict: 400
│     └─ No SSL cert — plain WebSocket
├── Porfolio Analyser/server.py → Arya AI HTTP :8766 (llama3.1:latest + llama3.2:3b)
├── services/alerts/alert-engine.py   → FastAPI :8001 (APScheduler, 10 rules)
├── app.py                   → Flask :5000 (News Intel)
├── chatbot/brain.py         → Python :8000 (QFT engine)
├── services/arya-ai/server.py        → Arya AI service (auth.py, config.py, tts.py)
├── services/document-ai/server.py    → Document analysis (parser.py)
├── services/market-intelligence/app.py → Market data (fundamental/intraday/long/swing)
└── services/rag-engine/server.py     → RAG pipeline (jobs.py, scheduler.py, metrics.py)
       │
       ▼
Supabase  (Auth + Postgres 15 + Realtime + RLS)
Ollama    :11434  (local LLM server)

─── Vercel Edge ───────────────────────────────────
api/chat.js  →  POST /api/chat  →  OpenRouter (deployed, disabled)
```

---

## Quick Start

### Frontend only (no AI)

```bash
cd "Initial Deployment"
python -m http.server 3000
# Open http://localhost:3000
```

The pages, calculators and education modules work with just this.

### Voice AI (local Ollama)

```bash
# 1. Pull fastest model
ollama pull qwen2.5:3b

# 2. Start Ollama
ollama serve

# 3. Start voice agent (plain ws://, no SSL)
cd voiceagent && source .venv/bin/activate && python agent.py

# 4. Open http://localhost:3000 → click AI FAB → widget shows ONLINE ✅
#    (No SSL cert trust step needed — plain ws://)
```

---

## UI/UX Design System

### Hover System (`css/interactions.css` + `js/interactions.js`)

The site uses a **zero-fill hover vocabulary** — no flat background fills on hover, only depth and light cues:

| Element type | Effect |
|---|---|
| Cards | `translateY(-4px)` + border-glow + ambient depth shadow |
| Nav / sidebar links | Text brightens + icon shifts to accent (zero fill) |
| Ghost / outline buttons | Border accent glow + box-shadow ring |
| Primary buttons | `filter: brightness(1.06)` + deeper glow shadow |
| Tabs / chips | Border brightens + accent colour (zero fill) |
| TOC links | Left 2px accent bar slides in |
| Table rows / list items | Left accent bar + slight text shift |

`js/interactions.js` runs once on `DOMContentLoaded` to strip inline `onmouseover` background handlers and apply `data-hover` attribute overrides. Uses `MutationObserver` to catch JS-set backgrounds during hover.

### Design Token System (`css/design-tokens.css`)

133 CSS variables — single source of truth. All values adapt when `[data-theme="light"]` is applied to `<html>`.

```css
/* Backgrounds */  --bg-main, --bg-surface, --bg-glass, --bg-sidebar
/* Text */         --text-primary, --text-secondary, --text-muted, --text-inverse
/* Accent */       --accent, --accent-primary, --accent-secondary, --accent-soft
/* Semantic */     --color-success/error/warning/info  (+ -soft variants)
/* Borders */      --border-soft, --border-medium, --border-hard
/* Shadows */      --card-shadow, --card-shadow-hover, --shadow-0 … --shadow-5
/* Spacing */      --space-1 (4px) … --space-36 (144px)  [8-point scale]
/* Typography */   --font-sans, --font-mono, --fs-xs … --fs-hero
```

### Theme System

| Mechanism | Detail |
|---|---|
| Anti-FOUC | Inline `<script>` IIFE in `<head>` before any `<link>` |
| Persistence | `localStorage['finos-theme']`, `localStorage['theme']`, `FINOS_SYS_SETTINGS.theme` |
| Light-mode coverage | 360 rules in `theme.css` |
| Page coverage | anti-FOUC and theme toggle coverage NOT VERIFIED |

---

## Portfolio.AI — Feature Map (v10, June 13, 2026)

`Porfolio Analyser/portfolio-analyser-v10.html` is a standalone **22,570-line** single-page institutional quant suite for Zerodha portfolios. Arya AI is embedded on all 10 pages.

**Arya backend:** `server.py` on port **8766** (HTTP, local only). Analysis model: `llama3.1:latest` (num_ctx 2560, temp 0.25). Chat model: `llama3.2:3b` (num_ctx 1536, temp 0.30).

**Arya AI improvements (June 13, 2026):** Rich live macro context (Nifty session tone, India VIX regime signal, USD/INR, Crude, Gold) injected into every prompt via `_aryaGetMarketCtx()`. Smart dynamic chips auto-computed from portfolio state (`_aryaDynamicChips` — concentration/tax-harvest/VIX/momentum). Enhanced `aryaFormat()` with VERDICT callout box, styled ⚡ ARYA'S CALL footer, OVERWEIGHT/UNDERWEIGHT/NEUTRAL badges, bullet styling. `window._macroLive` cache wired to `renderMacroTile()`. Anti-hallucination: 16 vectors eliminated, NSE sector map enforced, chat temperature 0.30.

### Pages / Tabs

| Section | Feature |
|---|---|
| **Overview** | Squarified treemap (EQ+ETF / MF split) · Sankey flow · Sector bubble chart · Arya AI |
| **Holdings (Equity)** | EQ table · MF table · ETF deep-dive · SIP future value calculator · Arya AI |
| **Sectors** | Sector-level allocation, P&L, concentration risk · Arya AI |
| **Insights** | AI-generated portfolio insights · Arya AI |
| **Tax Planner** | Tax-loss harvesting · STCG/LTCG breakdowns · cost-basis estimation · Arya AI |
| **Rebalance Planner** | ⚖ Rebalance · 💰 Deploy Cash · 📅 SIP Auto-Allocator · Arya AI |
| **Analytics & Health** | Health score · Risk-adjusted metrics · Correlation matrix · Factor exposure · Arya AI |
| **Quant Intelligence** | 10-tab quant engine · Arya AI |
| **Research Hub** | Per-stock technical analysis · fundamentals · quant screens · Arya AI |
| **Watchlist & Screener** | 6 preset screens, custom filters, localStorage watchlist · Arya AI |

### Quant Intelligence Tabs

| Tab | Feature |
|---|---|
| 📐 Alpha Metrics | IR · Jensen's α · Treynor · Active Share · Tracking Error · Sharpe · Sortino |
| 📡 Signals | Momentum/reversal · RSI · pairs detector · statistical alpha predictions |
| 🎲 Monte Carlo | 10,000-path portfolio fan chart **+ Per-Holding MC probability cones** (new) |
| ⚙️ Optimization | Mean-variance efficient frontier · Sharpe-maximising weights |
| 📜 Backtesting | Strategy backtester **+ Rebalance Frequency Comparison Q vs A vs B&H** (new) |
| ⚡ Stress Tests | Historical scenario stress · CVaR · return distribution |
| 🔗 Correlation | Full Pearson heatmap · best/worst pairs · diversification score |
| 📊 Factor & Risk | Factor radar · risk decomposition · rolling perf · attribution · frontier |
| 🛡️ Hedge | **Options Overlay** (new): Nifty put insurance · covered call builder · IV vs HV |
| 🧬 FF5 Factors | **Fama-French 5-Factor Regression** (new): Mkt-RF · SMB · HML · RMW · CMA |

### SIP Auto-Allocation Algorithm

```
deficit(holding) = max(0, targetPct - currentPct) × (totInv + sipAmount)
sipAlloc(holding) = deficit(holding) / Σdeficits × sipAmount
```
Holdings at or above target receive ₹0. Zero selling → zero capital gains tax.

### Black-Scholes Hedging (Options Overlay)

```
d1 = (ln(S/K) + (r + σ²/2)T) / (σ√T)
d2 = d1 - σ√T
Put = K·e^(-rT)·N(-d2) - S·N(-d1)   [S=1 normalized, r=7% India RFR]
N(x) via erf(|x|/√2) — Abramowitz & Stegun 7.1.26
```

### Fama-French 5-Factor Model

| Factor | Source | India Premium |
|---|---|---|
| Mkt-RF | `SECTOR_BETA` weighted avg | 15%/yr |
| SMB | Cap-adjusted sector loading | 4%/yr |
| HML | P/B tilt from sector | 5%/yr |
| RMW | ROE proxy from sector | 4%/yr |
| CMA | Capex discipline from sector | 3%/yr |

---

## Arya AI Sidebar Panel (v4.0 header label, internal sections go up to v6.0)

`js/arya-sidebar-panel.js` (7,945 lines) is an IIFE injected on 113 app pages. It provides a slide-in panel with an **8-tab system** so users can access AI chat, financial roadmap, mind map, life timeline, financial pulse, spending calendar, India affordability map, and a standalone agent view from any page without navigating away.

### Tab System

| Tab | Label | Content |
|---|---|---|
| 💬 Chat | Chat | Arya AI chat (existing) — Ollama `qwen3:14b`, page-scoped context, follow-up chips |
| 🗺️ Plan | Plan | Personalised financial roadmap — DNA-themed step cards (Unsplash images, progress badges) |
| 🧠 Map | Map | Interactive SVG mind map — pan (drag), zoom (scroll/pinch), click-to-expand nodes |
| 🌅 Life | Life | Life-journey timeline — horizontal scroll, milestone cards with photos, drag-scroll |
| 📊 Pulse | Pulse | Live financial pulse/health dashboard (`#arya-pulse-container`) |
| 📅 Cal | Cal | Spending calendar (`#arya-cal-container`) |
| 🇮🇳 India | India | India affordability map (`#arya-map-container`) |
| 🤖 Agent | Agent | Standalone agent view (`#arya-agent-container`) |

### Architecture

- **Lazy rendering** — visual tabs only render on first click; `_rmRendered`/`_mmRendered`/`_tlRendered` flags prevent double-renders.
- **`ensureRoadmapEngine(cb)`** — if `arya-roadmap.js` is not on the page, dynamically injects a `<script>` tag by deriving the URL from the panel script's own `src` attribute. Calls `cb` on load.
- **`switchAryaTab(name)`** — swaps `active` class on `.asp-tab` buttons and `.asp-view` panels; triggers lazy-render for roadmap / mindmap / timeline.
- **"Ask Arya" buttons** — each visual view has an `.asp-view-ask-btn` that switches to the Chat tab and fires a pre-filled question via `sendMessage()`.
- **Public API** — `AryaSidebar.open()`, `AryaSidebar.close()`, `AryaSidebar.ask(q)`, `AryaSidebar.clearHistory()`.

### arya-roadmap.js Engine (990 lines)

`js/arya-roadmap.js` is a fully self-contained visual module. It can be loaded on any page (no additional CSS required):

```javascript
// Public API
AryaRoadmap.init(roadmapEl, mindmapEl, timelineEl);
// Pass null for views you don't want rendered.
// injectStyles() is called automatically — no <style> block needed.
```

`injectStyles()` injects a `<style id="arya-rm-styles">` tag (guard: runs once) with all `.rm-*`, `.mm-*`, and `.tl-*` classes. The engine reads `localStorage` for Financial DNA archetype, risk profile, income, age, and goals to personalise all three views.

---

## Testing & Quality Gates

Tests run without a backend (the two probes in `go_no_go.sh` need the network). From this folder:

```bash
scripts/verify.sh        # the one gate: check, all JS tests, all pytest files; exit 0 = pass
scripts/go_no_go.sh      # release decision: verify.sh plus the live-site and database probes
npm run check            # static audits (tokens, links, search coverage, JS syntax, ids, routes, secrets) + search-index freshness   (~15 s)
npm test                 # all JS unit tests + all pytest files (browser suites need Playwright + Chromium)
npm run index            # regenerate the auto part of js/finos-search-index.js after adding a page
python3 tests/smoke_pages.py     # every page, dark + light — fails on JS errors / 404s            (~15 min)
python3 tests/csp_check.py       # every page under the PRODUCTION Content-Security-Policy          (~10 min)
python3 tests/mobile_check.py    # every page at 375px — horizontal overflow, tiny tap targets      (~3 min)
python3 tests/perf_budget.py     # JS weight per page vs tests/perf_budget.json
```

The phone app is checked separately, from `mobile/`: `npm test` (1,371 tests on 22 Oct 2026), `npm run typecheck`, `npm run lint` (no warnings allowed) and `npm run reels:check -- --all` for the reel library. See [mobile/README.md](mobile/README.md).

`.github/workflows/ci.yml` runs the fast + browser suites on every push/PR and the full crawls nightly. Details: [tests/README.md](tests/README.md), [docs/features/UPGRADES_OCT_2026.md](docs/features/UPGRADES_OCT_2026.md).

---

## Folder Structure

```
Initial Deployment/
├── index.html                  Public landing page
├── login.html                  Auth page
├── manifest.json               PWA manifest
├── sw.js                       Service worker
├── vercel.json                 Rewrites, security headers, CSP, iframe override
├── api/
│   └── chat.js                 Vercel Edge Function — OpenRouter proxy
├── html/                       125 main app pages
├── css/                        48 stylesheets
├── js/                         163 JavaScript modules
├── assets/                     Images, icons, fonts
├── calculators/                90 standalone HTML calculators
│   ├── investment & wealth/    sip.html, sip-optimizer.html, swp.html ...
│   ├── loans, debt & emi/      emi.html, home.html, car.html ...
│   ├── banking & fixed income/ fd.html, ppf.html, epf.html, nps.html ...
│   ├── tax & salary/           income.html, oldnew.html, 80c.html ...
│   ├── retirement & life planning/
│   ├── financial health/
│   ├── trading & markets/
│   ├── desi reality check/
│   └── core-thinking/
├── voiceagent/
│   ├── agent.py                WebSocket AI server (ws://127.0.0.1:8765 — plain, no SSL)
│   ├── index.html              Voice agent UI + navigation engine (standalone — needs its own run.sh, 404s under a plain static server)
│   ├── requirements.txt        faster-whisper, ollama, edge-tts, websockets, httpx
│   ├── schema.sql              Supabase agent_memories table DDL
│   └── .env.example            Env var template
├── services/alerts/
│   └── alert-engine.py         FastAPI :8001 — 10 rules, VAPID push
├── services/arya-ai/                    Arya AI service — server.py, auth.py, config.py, tts.py
├── chatbot/                    brain.py — QFT engine, Python :8000
├── services/document-ai/                Document analysis — server.py, parser.py
├── services/market-intelligence/        Market data service — app.py, fundamental/intraday/long/swing.py
├── services/rag-engine/                 RAG pipeline — server.py, jobs.py, scheduler.py, metrics.py, .venv/
├── services/stock-engine/                Stock research backend
├── mobile/                      Expo SDK 57 / React Native app ("finos-mobile") — separate from the web site; android/ is generated and git-ignored
├── sml/                         Small-model work: intent-router dataset, training script, dev predictor, leakage tests (see sml/README.md)
├── scripts/                     Maintenance/one-off scripts
├── tests/                       pytest suite (conftest.py, test_health_score.py, test_rules.py)
├── supabase/                    Supabase project config/migrations
├── News1/                       Standalone Vite+Express+Supabase news microservice — needs its own `npm run dev`, raw index.html 404s under a plain static server
├── TradeJournal/               Trade journal (standalone, own CSS/JS, no build step)
├── Porfolio Analyser/          Portfolio.AI v10 (22,570-line single-file quant app)
│   ├── portfolio-analyser-v10.html   Full institutional quant suite + Arya AI on all 10 pages
│   └── server.py                    Arya AI backend — HTTP :8766 (llama3.1:latest + llama3.2:3b)
├── docs/                       56 documentation files (plus agent-notes/, audit/, review/, voice/)
└── .vercelignore               Excludes some backends and node_modules (not the voice TLS key: see docs/security/THREAT_MODEL.md)
```

Note: the Expense Engine card on `track-finances.html` links to `http://localhost:5173/`, a standalone Vite dev server that is not currently present in this repo snapshot — run it separately if you have that project checked out elsewhere, or the card shows its own "local app offline" message.

---

## Deployment

Tracked in git (`origin` → `github.com/vikasmanjunath-dev/FIN-OS`, branch `main`), but Vercel deploys directly from the local files regardless of git state — no push required first:

```bash
cd "Initial Deployment"
vercel --prod --yes
```

See [docs/ops/DEPLOYMENT.md](docs/ops/DEPLOYMENT.md) for the full checklist, vercel.json reference, and rollback procedure.
