/**
 * arya-ai.js  — FIN·OS Universal AI Engine  v2.0
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop this one script on any page to unlock:
 *   • Calculator AI explainer     (AryaAI.explainCalc)
 *   • Dashboard AI brief          (AryaAI.dashboardBrief)
 *   • Portfolio risk check        (AryaAI.portfolioRisk)
 *   • Learn-page "Ask Arya"       (AryaAI.injectLearnButton)
 *   • News sentiment              (AryaAI.newsSentiment)
 *   • Pre-trade clearance         (AryaAI.preTradeClearance)
 *   • General chat                (AryaAI.ask)
 *
 * Transport priority:
 *   1. Arya WebSocket  wss://127.0.0.1:8765  (voiceagent — full TTS + memory)
 *   2. Ollama HTTP API https://127.0.0.1:8767  (HTTPS proxy → localhost:11434)
 *   3. Graceful offline fallback
 *
 * Zero cloud cost. Runs 100% locally. Complete privacy.
 * ─────────────────────────────────────────────────────────────────────────────
 */
(function (global) {
  'use strict';

  /* ══════════════════════════════════════════════════════════════════════════
     CONFIG
  ══════════════════════════════════════════════════════════════════════════ */
  const OLLAMA_URL   = 'https://127.0.0.1:8767/api/generate';
  const OLLAMA_MODEL = 'qwen3:14b';          // matches voiceagent
  const WS_URL       = 'wss://127.0.0.1:8765';
  const TIMEOUT_MS   = 45_000;

  function configuredVoiceSpeed() {
    try {
      const speed = Number(JSON.parse(global.localStorage.getItem('FINOS_SYS_SETTINGS') || '{}').aiVoiceSpeed);
      return Number.isFinite(speed) ? Math.min(2, Math.max(0.6, speed)) : 1;
    } catch { return 1; }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     SYSTEM PROMPT — Finance AI persona
  ══════════════════════════════════════════════════════════════════════════ */
  const BASE_SYSTEM = `You are Arya, FIN·OS's AI financial coach for Indian investors.
Persona: Brilliant IIM-educated friend who explains finance like a real person over chai.
Language: Mix of English + Hinglish (natural desi tone — "bhai", "yaar", "ek second").
Rules:
• Be concise — 2-4 sentences max unless asked to elaborate
• Always ground advice in Indian context (INR, Indian markets, SEBI, RBI, BSE/NSE)
• Use ₹ symbol, Indian numbering (L = lakh, Cr = crore, K = thousand)
• End with ONE actionable tip or question
• NEVER give wrong numbers — if uncertain, say so honestly
• No markdown formatting — plain conversational text only`;

  /* ══════════════════════════════════════════════════════════════════════════
     USER CONTEXT — reads from window.FINOS_USER_CONTEXT (set by finos-context.js)
     Falls back gracefully to localStorage if context script isn't loaded.
  ══════════════════════════════════════════════════════════════════════════ */

  const INR = n => '₹' + Number(n || 0).toLocaleString('en-IN');

  /**
   * Build a rich, structured context block from window.FINOS_USER_CONTEXT.
   * This is appended to every AI system prompt automatically so Arya always
   * knows everything about the user — profile, transactions, goals, portfolio,
   * budget, trade journal, DNA scores, and more.
   */
  function _buildContextBlock() {
    const ctx = window.FINOS_USER_CONTEXT;
    const lines = [];

    // ── Identity ──────────────────────────────────────────────────────────
    const id = ctx?.identity || {};
    const name = id.name || localStorage.getItem('finos_display_name') || 'Investor';
    const dna  = id.financial_dna || localStorage.getItem('finos_financial_dna') || 'Explorer';
    lines.push('══ USER CONTEXT ══');
    const stage     = id.life_stage   || localStorage.getItem('finos_stage')   || null;
    const incomeVal = id.income_range  || localStorage.getItem('finos_income')  ||
                      ctx?.budget_tracker?.income_monthly || null;
    const mindset   = id.mindset       || localStorage.getItem('finos_mindset') || null;
    lines.push(`Name: ${name} | DNA: ${dna}${stage ? ' | Stage: ' + stage : ''}`);
    if (incomeVal) lines.push(`Income: ₹${incomeVal}/month${mindset ? ' | Mindset: ' + mindset : ''}`);

    const interests = (() => {
      if (Array.isArray(id.interests)) return id.interests.join(', ');
      if (id.interests) return id.interests;
      try { return ((v)=>Array.isArray(v)?v:[])(JSON.parse(localStorage.getItem('finos_interests')||'[]')).join(', '); } catch { return 'stocks'; }
    })();
    lines.push(`Interests: ${interests}`);
    if (id.curiosity) lines.push(`Currently curious about: "${id.curiosity}"`);
    if (id.city)      lines.push(`City: ${id.city}`);

    // ── DB Profile ────────────────────────────────────────────────────────
    const prof = ctx?.profile || {};
    const healthScore  = prof.health_score  || localStorage.getItem('finos_health_score')  || 0;
    const netWorth     = prof.net_worth      || localStorage.getItem('finos_net_worth')      || 0;
    const savingsRate  = prof.savings_rate   || localStorage.getItem('finos_savings_rate')   || 0;
    lines.push(`Net worth: ${INR(netWorth)} | Savings rate: ${savingsRate}% | Health score: ${healthScore}/100`);

    // FIN-OS Money Score (js/finos-money-score.js) and the measured leak (js/finos-leak.js): real, on-device figures Arya must quote, not re-invent.
    try {
      const ms = JSON.parse(localStorage.getItem('finos_money_score') || 'null');
      const one = (v) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').slice(0, 120);
      if (ms && Number.isFinite(+ms.score)) {
        const weakest = ms.weakest && ms.weakest.label ? ` Weakest area: ${one(ms.weakest.label)} (${Math.round(+ms.weakest.score) || 0}/100).` : '';
        const next = ms.top && ms.top.title ? ` Best next move: ${one(ms.top.title)}.` : '';
        lines.push(`FIN-OS Money Score: ${Math.round(+ms.score)}/100.${weakest}${next} Quote this score; never invent a different one.`);
      }
      const leak = parseFloat(localStorage.getItem('finos_leak_monthly') || '0');
      if (leak > 0) lines.push(`Measured monthly money leak (discretionary spending): ${INR(leak)}.`);
    } catch (_) { /* a corrupt score must never break the prompt */ }

    // ── Financial DNA Scores (psychographic) ─────────────────────────────
    const dnaData = ctx?.dna || (() => { try { return JSON.parse(localStorage.getItem('FINOS_CORE_DNA') || 'null'); } catch { return null; } })();
    if (dnaData?.scores?.length >= 5) {
      lines.push(`DNA scores → Risk:${dnaData.scores[0]} Security:${dnaData.scores[1]} Status:${dnaData.scores[2]} Discipline:${dnaData.scores[3]} Growth:${dnaData.scores[4]} (out of 100)`);
    }
    if (dnaData?.archetype) lines.push(`Financial archetype: ${dnaData.archetype}`);

    // ── Transactions (from Supabase via finos-context) ────────────────────
    const tx = ctx?.financial?.transactions;
    if (tx) {
      lines.push(`Transactions: ${tx.count || tx.tx_count || 0} recorded | Income: ${INR(tx.total_income)} | Expenses: ${INR(tx.total_expense)} | Net: ${INR((tx.total_income||0)-(tx.total_expense||0))}`);
      if (tx.top_categories?.length) {
        lines.push(`Top spend categories: ${tx.top_categories.slice(0,4).map(c => `${c.cat} ${INR(c.amt)}`).join(' · ')}`);
      }
    }

    // ── Budget Tracker (from ExpenseTracker app) ──────────────────────────
    const budget = ctx?.budget_tracker;
    if (budget && budget.income_monthly) {
      lines.push(`Budget tracker: Income ₹${budget.income_monthly}/mo | Spent ₹${budget.spent_total} | Savings rate: ${budget.savings_rate}%`);
      if (budget.goals?.length) {
        lines.push(`Budget goals: ${budget.goals.slice(0,3).map(g => `${g.name} ${g.progress_pct||g.progress}%`).join(' · ')}`);
      }
      if (budget.fire_number) lines.push(`FIRE number: ${INR(budget.fire_number)} | Est. years to FIRE: ${budget.fire_years_estimate || 'calculating'}`);
      if (budget.total_debt)  lines.push(`Total debt: ${INR(budget.total_debt)}`);
    }

    // ── Financial Goals (from Supabase) ──────────────────────────────────
    const goals = ctx?.financial?.goals;
    if (goals?.length) {
      lines.push(`Goals: ${goals.slice(0,4).map(g => `${g.name} ${g.progress||0}% (${INR(g.saved||g.current||0)} / ${INR(g.target)})`).join(' · ')}`);
    }

    // ── Portfolio / Holdings (from Supabase) ─────────────────────────────
    const portfolio = ctx?.financial?.portfolio;
    if (portfolio) {
      lines.push(`Portfolio: ${INR(portfolio.total_value)} total | P&L: ${INR(portfolio.pnl)} (${portfolio.pnl_pct > 0 ? '+' : ''}${portfolio.pnl_pct}%)`);
      if (portfolio.holdings?.length) {
        lines.push(`Holdings: ${portfolio.holdings.slice(0,6).map(h => `${h.symbol} (qty:${h.quantity})`).join(', ')}`);
      }
    }

    // ── Trade Journal (from TradeBook Pro localStorage) ───────────────────
    const journal = ctx?.trade_journal;
    if (journal?.total_trades) {
      lines.push(`Trade journal: ${journal.total_trades} trades | Win rate: ${journal.win_rate}% | Total P&L: ${INR(journal.total_pnl)} | Profit factor: ${journal.profit_factor || '–'}`);
      if (journal.current_streak) lines.push(`Current streak: ${journal.current_streak}`);
      if (journal.worst_symbol?.sym) lines.push(`Worst symbol: ${journal.worst_symbol.sym} (${INR(journal.worst_symbol.pnl)})`);
    }

    // ── Engagement ────────────────────────────────────────────────────────
    const eng = ctx?.engagement;
    if (eng?.streak_days > 0) {
      lines.push(`Activity streak: ${eng.streak_days} consecutive days (best: ${eng.longest_streak})`);
    }
    if (eng?.total_sessions > 0) {
      lines.push(`Total sessions: ${eng.total_sessions} · Member for: ${eng.days_since_first || 0} days`);
    }

    // ── Behavioral Intelligence (DNA debrief + behavioral debt) ──────────
    const beh = ctx?.behavioral;
    if (beh) {
      if (beh.primary_bias) lines.push(`Primary behavioral bias: ${beh.primary_bias.replace(/_/g,' ')} (annual cost: ${INR(beh.annual_bias_cost)}, 5-year compounded: ${INR(beh.compounded_5yr_cost)})`);
      if (beh.finos_score)  lines.push(`FIN-OS Wealth Behavior Score: ${beh.finos_score}/100 (${beh.finos_tier})`);
      if (beh.dna_history_count > 1) lines.push(`DNA scans completed: ${beh.dna_history_count} (latest 3: ${(beh.dna_evolution || []).map(e => e.date + ' ' + (e.archetype||'?')).join(' → ')})`);
      if (beh.tax_savings_potential > 0) lines.push(`Tax optimization potential this FY: ${INR(beh.tax_savings_potential)}`);
    }

    // ── Tracker Suite (Phases 28-33: net worth breakdown, FIRE, tax, insurance, goals) ──
    const ts = ctx?.tracker_suite;
    if (ts) {
      // Asset class breakdown
      const _assetParts = [];
      if (ts.equity_value   > 0) _assetParts.push(`Equity ${INR(ts.equity_value)}`);
      if (ts.sip_value      > 0) _assetParts.push(`MF/SIP ${INR(ts.sip_value)}`);
      if (ts.fd_value       > 0) _assetParts.push(`FD/PPF ${INR(ts.fd_value)}`);
      if (ts.gold_value     > 0) _assetParts.push(`Gold ${INR(ts.gold_value)}`);
      if (ts.property_value > 0) _assetParts.push(`Property ${INR(ts.property_value)}`);
      if (ts.crypto_value   > 0) _assetParts.push(`Crypto ${INR(ts.crypto_value)}`);
      if (ts.cash_value     > 0) _assetParts.push(`Cash ${INR(ts.cash_value)}`);
      if (ts.epf_value      > 0) _assetParts.push(`EPF ${INR(ts.epf_value)}`);
      if (ts.nps_value      > 0) _assetParts.push(`NPS ${INR(ts.nps_value)}`);
      if (ts.ppf_value      > 0) _assetParts.push(`PPF/SS ${INR(ts.ppf_value)}`);
      if (_assetParts.length) lines.push(`Asset breakdown: ${_assetParts.join(' · ')}${ts.total_assets > 0 ? ' | Total: ' + INR(ts.total_assets) : ''}`);

      // FIRE progress
      if (ts.fire_percent > 0) {
        lines.push(`FIRE progress: ${ts.fire_percent.toFixed(1)}% of 25× annual-expense corpus${ts.fire_percent >= 100 ? ' — FIRE ACHIEVED 🎉' : ''}`);
      }

      // Tax optimisation
      if (ts.tax_regime) {
        const gapNote = ts.s80c_gap > 5000
          ? ` | 80C gap: ${INR(ts.s80c_gap)} (save ~${INR(Math.round(ts.s80c_gap * 0.31))} in tax)`
          : ts.s80c_used >= 150000 ? ' | 80C fully utilised ✓' : '';
        lines.push(`Tax regime: ${ts.tax_regime} is better (annual liability: ${INR(ts.tax_liability)})${gapNote}`);
      } else if (ts.s80c_used > 0) {
        lines.push(`80C invested: ${INR(ts.s80c_used)} of ₹1.5L limit${ts.s80c_gap > 0 ? ` | Gap: ${INR(ts.s80c_gap)}` : ' — maxed ✓'}`);
      }

      // Insurance coverage
      const _insStatus = ts.has_health_ins && ts.has_life_ins
        ? 'health insurance ✓ + life/term ✓'
        : ts.has_health_ins
          ? 'health insurance ✓ — no life/term insurance detected ⚠️'
          : ts.has_life_ins
            ? 'life/term insurance ✓ — NO health insurance ⚠️'
            : ts.ins_count > 0
              ? `${ts.ins_count} polic${ts.ins_count > 1 ? 'ies' : 'y'} tracked — no health or life insurance detected ⚠️`
              : 'no insurance tracked — health insurance is priority #1 ⚠️';
      lines.push(`Insurance: ${_insStatus}`);

      // Goals from Life Goals Planner
      if (ts.goals_count > 0) {
        lines.push(`Life goals: ${ts.goals_count} goal${ts.goals_count > 1 ? 's' : ''} | Monthly SIP needed: ${INR(ts.goals_sip_req)} | Feasibility: ${ts.goals_feasibility.toFixed(0)}%`);
      }

      // Health score (if not already shown from profile)
      if (ts.health_score > 0 && !healthScore) {
        lines.push(`FIN-OS wealth health score: ${ts.health_score}/100 (${ts.health_tier || '–'})`);
      }

      // EPF retirement projection
      if (ts.epf_value > 0) {
        const _epfLine = [`EPF corpus: ${INR(ts.epf_value)}`];
        if (ts.epf_projected > ts.epf_value) _epfLine.push(`projected ${INR(ts.epf_projected)} at retirement`);
        if (ts.epf_pension   > 0)            _epfLine.push(`EPS pension est. ${INR(ts.epf_pension)}/mo`);
        lines.push(_epfLine.join(' | '));
      }

      // NPS retirement projection
      if (ts.nps_value > 0) {
        const _npsLine = [`NPS corpus: ${INR(ts.nps_value)}`];
        if (ts.nps_projected > ts.nps_value) _npsLine.push(`projected ${INR(ts.nps_projected)} at 60`);
        if (ts.nps_annual_tax > 0)           _npsLine.push(`tax saving ${INR(ts.nps_annual_tax)}/yr via 80CCD`);
        lines.push(_npsLine.join(' | '));
      }

      // PPF & small savings
      if (ts.ppf_value > 0) {
        const _ppfLine = [`PPF/small savings: ${INR(ts.ppf_value)}`];
        if (ts.ppf_80c > 0) _ppfLine.push(`80C eligible ${INR(Math.min(ts.ppf_80c, 150000))}/yr`);
        lines.push(_ppfLine.join(' | '));
      }

      // Salary structure
      if (ts.salary_ctc > 0) {
        const _sLine = [`CTC: ${INR(ts.salary_ctc)}`];
        if (ts.salary_take_home > 0) _sLine.push(`take-home ~${INR(ts.salary_take_home)}/mo`);
        if (ts.salary_hra_exempt > 0) _sLine.push(`HRA exempt ${INR(ts.salary_hra_exempt)}/yr`);
        lines.push(_sLine.join(' | '));
      }

      // Emergency fund status
      if (ts.emergency_fund > 0 || ts.monthly_expense > 0) {
        const _mc = ts.emergency_months_covered || 0;
        const _efStatus = _mc >= 6 ? `✓ ${_mc.toFixed(1)} months covered — fully funded`
          : _mc >= 3 ? `⚠ ${_mc.toFixed(1)} months covered — below 6-month target`
          : `🚨 only ${_mc.toFixed(1)} months covered — critical gap`;
        lines.push(`Emergency fund: ${ts.emergency_fund > 0 ? INR(ts.emergency_fund) : 'not set'} | ${_efStatus}`);
      }

      // Goals feasibility + SIP gap
      if (ts.goals_count > 0 && ts.goals_feasibility > 0) {
        const _gfColor = ts.goals_feasibility >= 80 ? '✓' : ts.goals_feasibility >= 50 ? '⚠' : '🚨';
        const _sipGap  = (ts.goals_total_sip || ts.goals_sip_req) > 0
          ? ` | SIP needed: ${INR(ts.goals_total_sip || ts.goals_sip_req)}/mo`
          : '';
        lines.push(`Goals feasibility: ${_gfColor} ${ts.goals_feasibility}% (${ts.goals_count} goals)${_sipGap}`);
      }

      // Rebalancing alert
      if (ts.rebalance_needed) {
        lines.push(`Portfolio rebalancing needed — one or more asset classes have drifted >5% from target allocation. See Rebalancer tool.`);
      }

      // Passive income & financial freedom
      if (ts.passive_income_mo > 0) {
        const _cov = Number(ts.passive_coverage) || 0;
        const _freedomStatus = _cov >= 100 ? '✓ financially free — passive income exceeds expenses'
          : _cov >= 75 ? `${_cov.toFixed(0)}% freedom — coast-FIRE territory`
          : _cov >= 50 ? `${_cov.toFixed(0)}% freedom — half expenses covered passively`
          : `${_cov.toFixed(0)}% freedom — building passive income base`;
        lines.push(`Passive income: ${INR(ts.passive_income_mo)}/mo | ${_freedomStatus}`);
      }

      // SIP step-up advantage
      if (ts.sip_stepup_corpus > 0 && ts.sip_stepup_gain > 0) {
        const _gainPct = ts.sip_flat_corpus > 0 ? Math.round(ts.sip_stepup_gain / ts.sip_flat_corpus * 100) : 0;
        lines.push(`SIP step-up: projected ${INR(ts.sip_stepup_corpus)} with step-up vs ${INR(ts.sip_flat_corpus)} flat (+${INR(ts.sip_stepup_gain)} / ${_gainPct}% more wealth). Use the SIP Step-Up Planner to see year-by-year growth.`);
      }

      // Life insurance coverage gap
      if (ts.life_cover_needed > 0) {
        lines.push(`Life insurance gap: ${INR(ts.life_cover_needed)} additional term cover needed (HLV: ${INR(ts.life_cover_hlv)}). User is under-insured — recommend buying a pure term plan.`);
      }

      // Tax harvest savings
      if (ts.harvest_tax_saved > 0) {
        const _ltcgNet = ts.harvest_ltcg_net > 0 ? ` | Net LTCG after harvest: ${INR(ts.harvest_ltcg_net)}` : '';
        lines.push(`Tax harvest opportunity: ${INR(ts.harvest_tax_saved)} in tax savings available this FY via loss booking and gain-sweeping within the ₹1.25L LTCG exemption${_ltcgNet}.`);
      }

      // Credit score health
      if (ts.cibil_score > 0) {
        const _csColor = ts.cibil_score >= 750 ? '✓' : ts.cibil_score >= 650 ? '⚠' : '🚨';
        const _csLabel = ts.cibil_score >= 800 ? 'Excellent' : ts.cibil_score >= 750 ? 'Very Good' : ts.cibil_score >= 700 ? 'Good' : ts.cibil_score >= 650 ? 'Fair' : 'Poor';
        const _utilNote = ts.credit_util_pct > 30 ? ` | ⚠ utilization ${ts.credit_util_pct.toFixed(0)}% (target <30%)` : '';
        lines.push(`Credit score: ${_csColor} ${ts.cibil_score} (${_csLabel})${_utilNote}. See Credit Score Tracker for improvement tips and home loan rate impact.`);
      }

      // Home loan EMI burden
      if (ts.home_loan_emi > 0) {
        const _monthlyInc = ts.monthly_income || 0;
        const _emiPct = _monthlyInc > 0 ? Math.round(ts.home_loan_emi / _monthlyInc * 100) : 0;
        const _emiStatus = _emiPct > 0 ? ` (${_emiPct}% of income${_emiPct > 40 ? ' — above 40% rule ⚠' : ' ✓'})` : '';
        lines.push(`Home loan EMI: ${INR(ts.home_loan_emi)}/mo${_emiStatus} | Total interest: ${INR(ts.home_loan_total_interest)}. Use Home Loan Planner for prepayment scenarios.`);
      }

      // Windfall allocation
      if (ts.windfall_allocated > 0) {
        lines.push(`Windfall allocated: ${INR(ts.windfall_allocated)} distributed via priority waterfall (EF → debt → 80C → NPS → home loan → goals → wealth). See Bonus Allocator.`);
      }

      // Retirement readiness
      if (ts.retire_corpus > 0 || ts.retire_required > 0) {
        const _readyPct = ts.retire_required > 0 ? Math.round(ts.retire_corpus / ts.retire_required * 100) : 0;
        const _gap      = ts.retire_gap || 0;
        const _retStatus = _gap <= 0 ? `✓ on track — surplus ${INR(-_gap)}`
          : `⚠ gap of ${INR(_gap)} — need to invest more`;
        const _retLine = [`Retirement corpus: projected ${INR(ts.retire_corpus)} vs required ${INR(ts.retire_required)} (${_readyPct}% ready)`];
        _retLine.push(_retStatus);
        if (ts.retire_monthly_income > 0) _retLine.push(`estimated monthly income in retirement: ${INR(ts.retire_monthly_income)}`);
        lines.push(_retLine.join(' | '));
      }

      // Next tax deadline
      if (ts.next_tax_event) {
        const daysUntil = Math.ceil((new Date(ts.next_tax_event) - new Date()) / 86400000);
        if (daysUntil <= 90) lines.push(`Next tax deadline: ${ts.next_tax_event} (${daysUntil} days away)`);
      }
    }

    // ── Household / Couple data ───────────────────────────────────────────
    const household = ctx?.household;
    if (household?.partner_name) {
      lines.push(`Linked partner: ${household.partner_name} | Combined net worth: ${INR(household.combined_net_worth)} | Partner savings rate: ${household.partner_savings_rate}%`);
    }

    // ── Page context ──────────────────────────────────────────────────────
    if (ctx?._page_module) lines.push(`Current page: ${ctx._page_module}`);
    if (ctx?._sync_phase === 'full') lines.push(`[Data source: Supabase DB — complete]`);
    else                             lines.push(`[Data source: localStorage — login for full DB data]`);

    lines.push('══════════════════');
    return lines.filter(Boolean).join('\n');
  }

  /**
   * Return the personalised system prompt.
   * If a custom system is passed, append user context to it.
   * If null/undefined, use BASE_SYSTEM + context.
   */
  function _systemWithContext(customSystem) {
    const base = customSystem || BASE_SYSTEM;
    // Language + persona chosen in Settings (finos-prefs.js); '' when none chosen or module absent.
    let style = '';
    try { style = (global.FINOS && global.FINOS.aiDirective && global.FINOS.aiDirective()) || ''; } catch (_) {}
    if (style && base.includes('RESPONSE STYLE (user setting)')) style = '';
    // Don't inject if the caller already has the full context (e.g. News1 which builds its own)
    if (base.includes('══ USER CONTEXT ══')) return base + style;
    const ctx = _buildContextBlock();
    return base + '\n\n' + ctx + style;
  }

  /* ══════════════════════════════════════════════════════════════════════════
     STATE
  ══════════════════════════════════════════════════════════════════════════ */
  let _ws        = null;
  let _wsReady   = false;
  let _wsQueue   = [];          // callbacks waiting for WS to open
  let _pendingCbs= {};          // req_id → {resolve, reject, timeout}
  let _reqId     = 0;

  /* ══════════════════════════════════════════════════════════════════════════
     TRANSPORT LAYER
  ══════════════════════════════════════════════════════════════════════════ */

  /**
   * Strip <think>…</think> reasoning blocks that qwen3 / deepseek-r1 emit.
   * Called on the accumulated text each token so the UI stays clean.
   */
  function _stripThinking(text) {
    // Remove complete blocks
    let s = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
    // If we're still inside an open block (not closed yet), trim from <think> onward
    const openIdx = s.indexOf('<think>');
    if (openIdx !== -1) s = s.slice(0, openIdx);
    return s.trim();
  }

  // Circuit breaker: several AI features start on one page load. When Ollama isn't running each of them used
  // to make its own doomed request (and log its own console error) — after one network failure, fail the rest
  // instantly for a while. HTTP errors and timeouts don't trip it (the server is there, just unhappy).
  const OLLAMA_DOWN_MS = 30_000;
  let _ollamaDownUntil = 0;

  /** Call Ollama HTTP API — stream tokens into onToken, resolve clean display text */
  async function _ollamaStream(system, prompt, onToken) {
    if (Date.now() < _ollamaDownUntil) throw new Error('Ollama offline');
    const ctrl = new AbortController();
    const tid   = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    let   full  = '';   // raw (including any think tokens)
    try {
      const res = await fetch(OLLAMA_URL, {
        method:  'POST',
        signal:  ctrl.signal,
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          model:  OLLAMA_MODEL,
          system: _systemWithContext(system),   // ← auto-inject full user context
          prompt: prompt,
          stream: true,
          options: {
            temperature: 0.7,
            num_predict: 512,   // ↑ was 256 — thinking models need room
            think:       false  // disable chain-of-thought for qwen3/deepseek-r1
          }
        }),
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
      const reader = res.body.getReader();
      const dec    = new TextDecoder();
      let   tail   = '';   // NDJSON line that straddles two network chunks
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const parts = (tail + dec.decode(value, { stream: true })).split('\n');
        tail = parts.pop();
        for (const line of parts) {
          if (!line.trim()) continue;
          try {
            const obj = JSON.parse(line);
            if (obj.response) {
              full += obj.response;
              // Pass clean display text (no think tokens) to the callback
              if (onToken) onToken(obj.response, _stripThinking(full));
            }
          } catch {}
        }
      }
      // Return clean text — callers cache/display this
      return _stripThinking(full);
    } catch (e) {
      if (e instanceof TypeError && !full) _ollamaDownUntil = Date.now() + OLLAMA_DOWN_MS;   // refused / unreachable
      throw e;
    } finally {
      clearTimeout(tid);
    }
  }

  /** Check if Ollama is reachable */
  async function _ollamaOnline() {
    if (Date.now() < _ollamaDownUntil) return false;   // already known down — don't add another failed request
    try {
      const r = await fetch('https://127.0.0.1:8767/api/tags', { signal: AbortSignal.timeout(2000) });
      if (r.ok) _ollamaDownUntil = 0;
      return r.ok;
    } catch { _ollamaDownUntil = Date.now() + OLLAMA_DOWN_MS; return false; }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     UI HELPERS
  ══════════════════════════════════════════════════════════════════════════ */

  /** Inject shared CSS once */
  function _injectCSS() {
    if (document.getElementById('arya-ai-styles')) return;
    const style = document.createElement('style');
    style.id = 'arya-ai-styles';
    style.textContent = `
      /* ── Arya AI Panel ─────────────────────────────────────── */
      .arya-ai-panel {
        margin-top: 24px;
        border-radius: 18px;
        background: linear-gradient(135deg, rgba(0,255,136,.06) 0%, rgba(0,212,255,.04) 100%);
        border: 1px solid rgba(0,255,136,.18);
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .arya-ai-panel.hidden { display: none; }
      .arya-ai-header {
        display: flex; align-items: center; gap: 10px;
        padding: 14px 20px;
        background: rgba(0,255,136,.08);
        border-bottom: 1px solid rgba(0,255,136,.12);
        cursor: pointer; user-select: none;
      }
      .arya-ai-header-icon {
        width: 32px; height: 32px; border-radius: 10px;
        background: linear-gradient(135deg,#4d7cff,#00d4ff);
        display: flex; align-items: center; justify-content: center;
        font-size: 16px; flex-shrink: 0;
      }
      .arya-ai-header-title { font-weight: 700; font-size: 13px; color: #00ff88; letter-spacing: .4px; }
      .arya-ai-header-sub   { font-size: 11px; color: rgba(255,255,255,.5); margin-top: 1px; }
      .arya-ai-header-chevron { margin-left: auto; font-size: 13px; color: rgba(255,255,255,0.58); transition: transform .2s; }
      .arya-ai-panel.collapsed .arya-ai-header-chevron { transform: rotate(-90deg); }
      .arya-ai-body {
        padding: 18px 20px;
        font-size: 14px; line-height: 1.7;
        color: rgba(255,255,255,.82);
        min-height: 52px;
      }
      .arya-ai-panel.collapsed .arya-ai-body { display: none; }
      .arya-ai-streaming { color: rgba(255,255,255,.62); }
      .arya-ai-cursor::after { content: '▌'; animation: aryaBlink .7s infinite; }
      @keyframes aryaBlink { 0%,100%{opacity:1} 50%{opacity:0} }
      .arya-ai-thinking {
        display: flex; align-items: center; gap: 8px;
        color: rgba(0,255,136,.7); font-size: 13px;
      }
      .arya-ai-thinking-dot {
        width: 7px; height: 7px; border-radius: 50%;
        background: #00ff88;
        animation: aryaPulse 1.2s infinite;
      }
      .arya-ai-thinking-dot:nth-child(2) { animation-delay: .2s; }
      .arya-ai-thinking-dot:nth-child(3) { animation-delay: .4s; }
      @keyframes aryaPulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1.1)} }
      .arya-ai-footer {
        padding: 10px 20px 14px;
        display: flex; gap: 8px; flex-wrap: wrap;
      }
      .arya-ai-btn {
        padding: 6px 14px; border-radius: 20px; border: none; cursor: pointer;
        font-size: 12px; font-weight: 600; transition: all .18s;
      }
      .arya-ai-btn-primary {
        background: linear-gradient(135deg,#4d7cff,#00d4ff);
        color: #fff;
      }
      .arya-ai-btn-primary:hover { opacity: .88; transform: translateY(-1px); }
      .arya-ai-btn-ghost {
        background: rgba(255,255,255,.07);
        color: rgba(255,255,255,.7);
        border: 1px solid rgba(255,255,255,.12);
      }
      .arya-ai-btn-ghost:hover { background: rgba(255,255,255,.12); }
      /* ── Sentiment badge ───────────────────────────────────── */
      .arya-sentiment-badge {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 4px 12px; border-radius: 20px;
        font-size: 12px; font-weight: 700;
      }
      .arya-sentiment-badge.bullish  { background:rgba(34,197,94,.15); color:#22c55e; }
      .arya-sentiment-badge.bearish  { background:rgba(239,68,68,.15);  color:#ef4444; }
      .arya-sentiment-badge.neutral  { background:rgba(148,163,184,.12);color:#94a3b8; }
      /* ── Learn "Ask Arya" floating btn ────────────────────── */
      #arya-learn-fab {
        /* bottom:96px used to land almost exactly on finos-widget.js's
           quick-log button (bottom:88px) on every one of the 15 learn-*
           pages that call injectLearnButton() (all of which also load
           finos-widget.js, which unconditionally auto-injects both the
           quick-log button AND finos-health-score.js's #finos-hs-trigger
           pill at bottom:140px/right:28px on every page site-wide) — so
           140px is also taken. 200px is the next free slot (matches the
           #arya-tax-fab convention on tax.html) and clears all three. */
        position: fixed; bottom: 200px; right: 24px; z-index: 998;
        background: linear-gradient(135deg,#4d7cff,#00d4ff);
        border: none; border-radius: 50px; padding: 12px 18px;
        color: #fff; font-size: 13px; font-weight: 700;
        cursor: pointer; box-shadow: 0 6px 24px rgba(0,212,255,.35);
        display: flex; align-items: center; gap: 8px;
        transition: transform .18s, box-shadow .18s;
      }
      #arya-learn-fab:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(0,212,255,.5); }
      /* ── Pre-trade clearance modal ─────────────────────────── */
      #arya-pretrade-modal {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(0,0,0,.75); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
      }
      #arya-pretrade-modal.hidden { display: none; }
      .arya-pretrade-box {
        width: min(500px, 92vw);
        background: linear-gradient(180deg,rgba(9,16,30,.97),rgba(7,11,20,.99));
        border: 1px solid rgba(0,255,136,.22); border-radius: 24px;
        padding: 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      .arya-pretrade-score {
        width: 100px; height: 100px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 36px; font-weight: 800; margin: 16px auto;
        border: 4px solid currentColor;
      }
      .arya-pretrade-score.green  { color:#22c55e; background:rgba(34,197,94,.12); }
      .arya-pretrade-score.yellow { color:#eab308; background:rgba(234,179,8,.12); }
      .arya-pretrade-score.red    { color:#ef4444; background:rgba(239,68,68,.12); }
      /* ── Dashboard AI Brief ────────────────────────────────── */
      #arya-dashboard-brief {
        margin-bottom: 24px;
        border-radius: 18px;
        background: linear-gradient(135deg, rgba(0,255,136,.06), rgba(0,212,255,.04));
        border: 1px solid rgba(0,255,136,.2);
        padding: 20px 24px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      #arya-dashboard-brief .brief-header {
        display: flex; align-items: center; gap: 10px; margin-bottom: 12px;
      }
      #arya-dashboard-brief .brief-icon {
        width: 36px; height: 36px; border-radius: 12px;
        background: linear-gradient(135deg,#4d7cff,#00d4ff);
        display: flex; align-items: center; justify-content: center; font-size: 18px;
      }
      #arya-dashboard-brief .brief-title { font-weight: 700; font-size: 13px; color: #00ff88; }
      #arya-dashboard-brief .brief-time  { font-size: 11px; color: rgba(255,255,255,0.58); }
      #arya-dashboard-brief .brief-text  {
        font-size: 14px; line-height: 1.7; color: rgba(255,255,255,.82);
      }
      #arya-dashboard-brief .brief-anomalies {
        margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px;
      }
      #arya-dashboard-brief .brief-chip {
        padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;
      }
      #arya-dashboard-brief .brief-chip.warn  { background:rgba(234,179,8,.15);  color:#eab308; }
      #arya-dashboard-brief .brief-chip.good  { background:rgba(34,197,94,.12);  color:#22c55e; }
      #arya-dashboard-brief .brief-chip.alert { background:rgba(239,68,68,.12);  color:#ef4444; }

      /* ── Light theme overrides for ALL inline AI panels ─────── */
      [data-theme="light"] #arya-home-tip,
      [data-theme="light"] #arya-tax-optimizer,
      [data-theme="light"] #arya-news-digest,
      [data-theme="light"] #arya-diag-panel,
      [data-theme="light"] #arya-roadmap-rec,
      [data-theme="light"] #arya-impact-calc,
      [data-theme="light"] #arya-xray-coach,
      [data-theme="light"] #arya-dashboard-brief {
        background: linear-gradient(135deg, rgba(79,124,255,.07), rgba(0,150,200,.04)) !important;
        border-color: rgba(79,124,255,.3) !important;
      }
      [data-theme="light"] #arya-home-tip-text,
      [data-theme="light"] #arya-tax-stream,
      [data-theme="light"] #arya-tax-answer,
      [data-theme="light"] #arya-news-digest-text,
      [data-theme="light"] #arya-diag-text,
      [data-theme="light"] #arya-roadmap-text,
      [data-theme="light"] #arya-impact-result,
      [data-theme="light"] #arya-xray-coach-text,
      [data-theme="light"] #arya-dna-text,
      [data-theme="light"] #arya-brief-text {
        color: #1a1a2e !important;
      }
      [data-theme="light"] .arya-ai-body { color: rgba(0,0,0,.78) !important; }
      [data-theme="light"] .arya-ai-header { background: rgba(0,150,100,.06) !important; }
      [data-theme="light"] .arya-ai-header-title { color: #007744 !important; }
      [data-theme="light"] .arya-ai-header-sub { color: rgba(0,0,0,0.62) !important; }
      [data-theme="light"] .arya-ai-header-chevron { color: rgba(0,0,0,0.62) !important; }
      [data-theme="light"] .arya-ai-streaming { color: rgba(0,0,0,.62) !important; }
      [data-theme="light"] .arya-ai-btn-ghost {
        background: rgba(0,0,0,.06) !important;
        color: rgba(0,0,0,.6) !important;
        border-color: rgba(0,0,0,.15) !important;
      }
      [data-theme="light"] .arya-ai-thinking { color: rgba(0,120,70,.8) !important; }
      [data-theme="light"] .arya-ai-thinking-dot { background: #007744 !important; }
      [data-theme="light"] #arya-dashboard-brief .brief-title { color: #0057cc !important; }
      [data-theme="light"] #arya-dashboard-brief .brief-time  { color: rgba(0,0,0,0.62) !important; }
      [data-theme="light"] #arya-dashboard-brief .brief-text  { color: #1a1a2e !important; }
      [data-theme="light"] #arya-brief-refresh-btn {
        border-color: rgba(79,124,255,.4) !important;
        background: rgba(79,124,255,.08) !important;
        color: #4f7cff !important;
      }
    `;
    document.head.appendChild(style);
  }

  /** Create an AI panel element attached below `anchorEl` */
  function _createPanel(id, title, subtitle) {
    _injectCSS();
    let panel = document.getElementById(id);
    if (panel) {
      // Reset body to thinking state so re-runs don't show stale content
      const body = panel.querySelector('.arya-ai-body');
      if (body) {
        body.innerHTML = `
          <div class="arya-ai-thinking">
            <span class="arya-ai-thinking-dot"></span>
            <span class="arya-ai-thinking-dot"></span>
            <span class="arya-ai-thinking-dot"></span>
            <span style="margin-left:4px;font-size:13px;">Arya soch rahi hai…</span>
          </div>`;
      }
      // Remove any stale footer buttons to prevent accumulation
      panel.querySelectorAll('.arya-ai-footer').forEach(f => f.remove());
      return panel;
    }
    panel = document.createElement('div');
    panel.id        = id;
    panel.className = 'arya-ai-panel';
    panel.innerHTML = `
      <div class="arya-ai-header" onclick="this.closest('.arya-ai-panel').classList.toggle('collapsed')">
        <div class="arya-ai-header-icon">🧠</div>
        <div>
          <div class="arya-ai-header-title">${title}</div>
          <div class="arya-ai-header-sub">${subtitle}</div>
        </div>
        <span class="arya-ai-header-chevron">▼</span>
      </div>
      <div class="arya-ai-body">
        <div class="arya-ai-thinking">
          <span class="arya-ai-thinking-dot"></span>
          <span class="arya-ai-thinking-dot"></span>
          <span class="arya-ai-thinking-dot"></span>
          <span style="margin-left:4px;font-size:13px;">Arya soch rahi hai…</span>
        </div>
      </div>
    `;
    return panel;
  }

  /** Stream Ollama response into a panel's body */
  async function _streamIntoPanel(panel, system, prompt, footerHTML) {
    const body = panel && panel.querySelector('.arya-ai-body');
    if (!body) return;
    body.innerHTML = '<span class="arya-ai-streaming arya-ai-cursor"></span>';
    const span = body.querySelector('span');

    try {
      // _ollamaStream already strips thinking tokens and returns clean text
      const clean = await _ollamaStream(system, prompt, (tok, display) => {
        if (display) span.textContent = display;
      });
      span.classList.remove('arya-ai-cursor');
      if (footerHTML) {
        // Remove any previously rendered footer buttons before adding new ones
        panel.querySelectorAll('.arya-ai-footer').forEach(f => f.remove());
        const footer = document.createElement('div');
        footer.className = 'arya-ai-footer';
        footer.innerHTML = footerHTML;
        panel.appendChild(footer);
      }
      return clean;
    } catch (e) {
      body.innerHTML = `<span style="color:inherit">${_ollamaOfflineMsg()}</span>`;
      return null;
    }
  }

  function _ollamaOfflineMsg() {
    if (!(/^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test((typeof location !== 'undefined' && location.hostname) || ''))) return 'Arya is not available right now. Everything else on this page works without it.';
    return `⚠️ Arya offline — agent.py running? If yes, browser is blocking the cert.
      <a href="https://127.0.0.1:8767" target="_blank" rel="noopener"
         onclick="setTimeout(function(){AryaAI._retryAllPanels&&AryaAI._retryAllPanels();},2800)"
         style="color:#00ff88;text-decoration:underline;cursor:pointer;font-weight:700;">
        👉 Click here to trust certificate
      </a>, then click ↺ Refresh above. (One-time fix per browser session.)`;
  }

  /* ══════════════════════════════════════════════════════════════════════════
     PUBLIC API
  ══════════════════════════════════════════════════════════════════════════ */

  const AryaAI = {};

  /* ── _speak: Text-to-speech via Web Speech API (graceful no-op fallback) ── */
  AryaAI._speak = function (text) {
    if (!text || typeof text !== 'string') return;
    try {
      if ('speechSynthesis' in window) {
        const utt = new SpeechSynthesisUtterance(text.slice(0, 200));
        utt.lang = 'en-IN';
        utt.rate = configuredVoiceSpeed();
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utt);
      }
    } catch (e) { /* TTS is non-critical — fail silently */ }
  };

  /* ── getContext: Returns the current FINOS_USER_CONTEXT object ── */
  AryaAI.getContext = function () {
    return window.FINOS_USER_CONTEXT || null;
  };

  /* ── getContextBlock: Returns pre-built context string for system prompts ── */
  AryaAI.getContextBlock = function () {
    return _buildContextBlock();
  };

  /* ── Q1: Calculator AI Explainer ────────────────────────────────────────── */
  /**
   * Call this after any calculator's calculate() function.
   *
   * @param {object} opts
   *   calcType   — 'cagr' | 'sip' | 'emi' | 'tax' | etc.
   *   inputs     — { label: value } pairs fed into the calculator
   *   outputs    — { label: value } pairs produced (the results)
   *   anchorEl   — DOM element to attach the AI panel below (default: first .verdict-box)
   */
  AryaAI.explainCalc = function (opts) {
    const { calcType = 'calculator', inputs = {}, outputs = {}, anchorEl } = opts;

    // Debounce — don't call Ollama on every slider tick
    clearTimeout(AryaAI._calcDebounce);
    AryaAI._calcDebounce = setTimeout(async () => {

      // Build anchor
      const anchor = anchorEl
        || document.querySelector('.verdict-box')
        || document.querySelector('.result-grid')
        || document.querySelector('.impact-right')
        || document.querySelector('main');
      if (!anchor) return;

      // Create / reuse panel
      let panel = document.getElementById('arya-calc-panel');
      if (!panel) {
        panel = _createPanel('arya-calc-panel', '🧠 Arya Explains', 'Plain-language breakdown of your result');
        anchor.insertAdjacentElement('afterend', panel);
      }

      // Build prompt
      const inputStr  = Object.entries(inputs).map(([k,v])  => `${k}: ${v}`).join(', ');
      const outputStr = Object.entries(outputs).map(([k,v]) => `${k}: ${v}`).join(', ');
      const prompt = `
Calculator type: ${calcType}
Inputs: ${inputStr}
Results: ${outputStr}

In 2-3 sentences of natural Hinglish, explain:
1. What this result means in practical terms for an Indian investor
2. Whether this result is good/bad/average with Indian context benchmark
3. ONE specific actionable tip based on these numbers

Keep it conversational, use ₹ and Indian numbers (L, Cr, K).
`.trim();

      const panel2 = document.getElementById('arya-calc-panel') || panel;   // fall back to the panel we just built if the anchor was re-rendered
      if (!panel2 || !panel2.isConnected) return;
      // Store refresh data safely to avoid inline JSON injection in onclick
      const _calcRefreshKey = '_aryaCalcData_' + Date.now();
      window[_calcRefreshKey] = { calcType, inputs, outputs };
      await _streamIntoPanel(
        panel2,
        BASE_SYSTEM,
        prompt,
        `<button class="arya-ai-btn arya-ai-btn-ghost" data-rk="${_calcRefreshKey}" onclick="AryaAI.explainCalc(window[this.dataset.rk])">🔄 Refresh</button>
         <button class="arya-ai-btn arya-ai-btn-primary" onclick="AryaAI._speak(document.querySelector('#arya-calc-panel .arya-ai-body').textContent)">🔊 Speak</button>`
      );
    }, 1200);  // 1.2s debounce — waits for user to stop sliding
  };

  /* ── Q3: Dashboard AI Brief ─────────────────────────────────────────────── */
  /**
   * Inject an AI morning brief above the dashboard content.
   * @param {object} data — { name, netWorth, savingsRate, healthScore, anomalies[] }
   * @param {Element} anchorEl — insert brief before this element
   */
  /**
   * @param {object}  data     — { name, netWorth, savingsRate, healthScore, anomalies[], customNote }
   * @param {Element} anchorEl — insert brief before this element
   * @param {boolean} force    — when true, skip daily cache and generate fresh
   */
  AryaAI.dashboardBrief = async function (data, anchorEl, force = false) {
    _injectCSS();

    const { name = 'Trader', netWorth = 0, savingsRate = 0,
            healthScore = 0, anomalies = [], customNote = null } = data;

    // Cache key: one brief per 4-hour window (re-generates if new data arrives)
    const cacheKey = 'arya_dash_brief_v2_' + Math.floor(Date.now() / (4 * 60 * 60 * 1000));
    const cached   = force ? null : sessionStorage.getItem(cacheKey);

    // Inject the brief panel into the DOM
    let brief = document.getElementById('arya-dashboard-brief');
    if (!brief) {
      brief = document.createElement('div');
      brief.id = 'arya-dashboard-brief';
      brief.innerHTML = `
        <div class="brief-header">
          <div class="brief-icon">🧠</div>
          <div style="flex:1;">
            <div class="brief-title">Arya's Morning Brief</div>
            <div class="brief-time" id="arya-brief-time">${new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})} · For ${String(name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
          </div>
          <button id="arya-brief-refresh-btn"
            onclick="AryaAI._refreshDashBrief()"
            title="Generate a fresh brief"
            style="padding:4px 10px;border-radius:8px;border:1px solid rgba(0,255,136,.25);
                   background:rgba(0,255,136,.06);color:#00ff88;font-size:10px;font-weight:700;
                   cursor:pointer;font-family:-apple-system,sans-serif;letter-spacing:.4px;flex-shrink:0;">
            ↺ Refresh
          </button>
        </div>
        <div class="brief-text" id="arya-brief-text">
          <div class="arya-ai-thinking">
            <span class="arya-ai-thinking-dot"></span>
            <span class="arya-ai-thinking-dot"></span>
            <span class="arya-ai-thinking-dot"></span>
            <span style="margin-left:4px">Arya tera brief bana rahi hai…</span>
          </div>
        </div>
        <div class="brief-anomalies" id="arya-brief-anomalies"></div>
      `;

      // Insert: if anchorEl is the placeholder div, put brief inside it
      if (anchorEl) {
        anchorEl.appendChild(brief);
      } else {
        (document.querySelector('.content-wrapper') || document.querySelector('main'))?.prepend(brief);
      }
    }

    // Store last-used args on the element so ↺ Refresh can re-invoke without new data fetch
    brief._lastData = { data, anchorEl };

    const textEl = document.getElementById('arya-brief-text');
    const refreshBtn = document.getElementById('arya-brief-refresh-btn');

    // Use cache — but only if it's clean (not broken/empty/contains think tags)
    if (cached && cached.length > 30 && !cached.includes('<think>')) {
      textEl.textContent = cached;
      _renderAnomalyChips(anomalies);
      return;
    }

    // Show thinking state while generating
    textEl.innerHTML = `<div class="arya-ai-thinking">
      <span class="arya-ai-thinking-dot"></span>
      <span class="arya-ai-thinking-dot"></span>
      <span class="arya-ai-thinking-dot"></span>
      <span style="margin-left:4px;font-size:13px;">Arya tera brief bana rahi hai…</span>
    </div>`;

    // If the personalization engine is loaded, use its rich prompt that includes
    // actual goal names, top spend categories, portfolio P&L, trade stats, etc.
    // Otherwise fall back to the basic field-by-field prompt.
    let prompt;
    if (typeof FinosPersona !== 'undefined' && typeof FinosPersona.buildRichBriefPrompt === 'function') {
      // customNote from dashboard.js already IS the rich prompt when FinosPersona
      // built it — use it directly to avoid double-wrapping.
      if (customNote && customNote.length > 200) {
        prompt = customNote;
      } else {
        prompt = FinosPersona.buildRichBriefPrompt(name);
      }
    } else {
      // Fallback: basic prompt (no FinosPersona loaded on this page)
      const noteStr    = customNote ? `\nNote: ${customNote}` : '';
      const anomalyStr = anomalies.length
        ? `\nFlags this month: ${anomalies.slice(0,3).join(' | ')}`
        : '';
      prompt = (
        `User's name: ${name}. ` +
        `Net worth: ₹${Number(netWorth).toLocaleString('en-IN')}. ` +
        `Savings rate: ${savingsRate}%. ` +
        `Financial health score: ${healthScore}/100.` +
        anomalyStr + noteStr +
        `\n\nWrite a 2-sentence morning brief in warm Hinglish — like a caring IIM friend over chai. ` +
        `Mention one specific number from above. End with one short question to reflect on today. ` +
        `Reply directly — no preamble, no "Sure!", just the brief.`
      ).trim();
    }

    textEl.innerHTML = '<span class="arya-ai-streaming arya-ai-cursor"></span>';
    const span = textEl.querySelector('span');
    if (refreshBtn) { refreshBtn.disabled = true; refreshBtn.textContent = '…'; }

    // Update timestamp on refresh
    const timeEl = document.getElementById('arya-brief-time');
    if (timeEl) timeEl.textContent = new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) + ` · For ${name}`;

    let firstToken = true;
    try {
      const result = await _ollamaStream(BASE_SYSTEM, prompt, (tok, display) => {
        if (display && display.trim()) {
          firstToken = false;
          span.textContent = display;
        }
      });
      span.classList.remove('arya-ai-cursor');

      // Only cache a clean, non-empty result
      if (result && result.length > 20) {
        sessionStorage.setItem(cacheKey, result);
        span.textContent = result;
      } else if (firstToken) {
        textEl.innerHTML = `<span style="color:inherit;font-size:13px;">${_ollamaOfflineMsg()}</span>`;
      }

      _renderAnomalyChips(anomalies);
    } catch {
      textEl.innerHTML = `<span style="color:inherit;font-size:13px;">${_ollamaOfflineMsg()}</span>`;
    } finally {
      if (refreshBtn) { refreshBtn.disabled = false; refreshBtn.textContent = '↺ Refresh'; }
    }
  };

  /** Called by the ↺ Refresh button in the dashboard brief panel */
  AryaAI._refreshDashBrief = function () {
    // Clear current 4-hour cache then re-call with force=true
    const cacheKey = 'arya_dash_brief_v2_' + Math.floor(Date.now() / (4 * 60 * 60 * 1000));
    sessionStorage.removeItem(cacheKey);
    // Re-use the last known data object stored on the brief element
    const brief = document.getElementById('arya-dashboard-brief');
    if (!brief || !brief._lastData) return;
    const { data, anchorEl } = brief._lastData;
    AryaAI.dashboardBrief(data, anchorEl, true);
  };

  /**
   * Clears all Arya session caches and retries the Morning Brief + Home tip.
   * Called automatically 2.8 s after the user clicks "trust certificate" link.
   */
  AryaAI._retryAllPanels = function () {
    Object.keys(sessionStorage)
      .filter(k => k.startsWith('arya_'))
      .forEach(k => sessionStorage.removeItem(k));
    if (typeof AryaAI._refreshDashBrief === 'function') AryaAI._refreshDashBrief();
    if (typeof window._aryaHomeTipRetry === 'function') window._aryaHomeTipRetry();
  };

  function _renderAnomalyChips(anomalies) {
    if (!anomalies || !anomalies.length) return;
    const chipEl = document.getElementById('arya-brief-anomalies');
    if (!chipEl || chipEl.children.length) return; // already rendered
    anomalies.forEach(a => {
      const chip = document.createElement('span');
      chip.className = 'brief-chip ' + (a.startsWith('⚠') ? 'warn' : a.startsWith('✅') ? 'good' : 'alert');
      chip.textContent = a;
      chipEl.appendChild(chip);
    });
  }

  /* ── Q5: Learn Page "Ask Arya" Button ────────────────────────────────────── */
  /**
   * Inject a floating "Samjha nahi? Ask Arya" button on learn pages.
   * Clicking it sends the currently selected text (or current section heading) to Arya.
   */
  AryaAI.injectLearnButton = function () {
    _injectCSS();
    if (document.getElementById('arya-learn-fab')) return;

    const fab = document.createElement('button');
    fab.id = 'arya-learn-fab';
    fab.innerHTML = '🧠 Samjha nahi?';
    fab.title = 'Ask Arya to explain the selected text';
    document.body.appendChild(fab);

    // Modal for response
    const modal = document.createElement('div');
    modal.id = 'arya-learn-modal';
    modal.style.cssText = `
      display:none; position:fixed; inset:0; z-index:9998;
      background:rgba(0,0,0,.75); backdrop-filter:blur(6px);
      align-items:center; justify-content:center;
    `;
    modal.innerHTML = `
      <div style="width:min(520px,92vw);background:rgba(9,16,30,.97);border:1px solid rgba(0,255,136,.22);border-radius:24px;padding:28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
          <div style="width:36px;height:36px;border-radius:12px;background:linear-gradient(135deg,#4d7cff,#00d4ff);display:flex;align-items:center;justify-content:center;font-size:18px;">🧠</div>
          <div>
            <div style="font-weight:700;font-size:14px;color:#00ff88;">Arya Explains</div>
            <div id="arya-learn-topic" style="font-size:11px;color:rgba(255,255,255,0.58);"></div>
          </div>
          <button onclick="document.getElementById('arya-learn-modal').style.display='none'"
            style="margin-left:auto;background:none;border:none;color:rgba(255,255,255,.5);font-size:22px;cursor:pointer;">×</button>
        </div>
        <div id="arya-learn-response" style="font-size:14px;line-height:1.7;color:rgba(255,255,255,.82);min-height:60px;"></div>
        <div style="margin-top:14px;display:flex;gap:8px;">
          <button id="arya-learn-more" class="arya-ai-btn arya-ai-btn-ghost" style="display:none">📖 Aur samjhao</button>
          <button class="arya-ai-btn arya-ai-btn-primary" onclick="AryaAI._speak(document.getElementById('arya-learn-response').textContent)">🔊 Bolne do Arya ko</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    fab.addEventListener('click', async () => {
      const sel  = window.getSelection()?.toString().trim();
      // Find current section heading
      const heading = document.querySelector('.chapter.active h2, .chapter.active h3, h2, h3');
      const topic   = sel || heading?.textContent?.trim() || document.title;

      document.getElementById('arya-learn-topic').textContent = topic.slice(0, 80);
      modal.style.display = 'flex';

      const resp = document.getElementById('arya-learn-response');
      resp.innerHTML = '<span class="arya-ai-cursor"></span>';
      const span = resp.querySelector('span');

      const prompt = `
Topic from a financial education page: "${topic}"

Explain this concept in 3-4 sentences using a desi analogy most Indians can relate to.
Then give one real example with actual numbers (₹ in Indian context).
Keep it friendly and conversational — like explaining to a friend at a chai stall.
`.trim();

      try {
        await _ollamaStream(BASE_SYSTEM, prompt, (tok, display) => { if (display) span.textContent = display; });
        span.classList.remove('arya-ai-cursor');
        document.getElementById('arya-learn-more').style.display = '';
        document.getElementById('arya-learn-more').onclick = async () => {
          resp.insertAdjacentHTML('beforeend', '\n\n');
          const span2 = document.createElement('span');
          resp.appendChild(span2);
          await _ollamaStream(BASE_SYSTEM,
            `Continue elaborating on: "${topic}". Give a more advanced insight or a common mistake to avoid. 2-3 sentences.`,
            (tok, all) => { span2.textContent = all; }
          );
        };
      } catch {
        resp.textContent = _ollamaOfflineMsg();
      }
    });

    // Also trigger on text selection
    document.addEventListener('mouseup', (e) => {
      const sel = window.getSelection()?.toString().trim();
      if (sel && sel.length > 15 && sel.length < 500) {
        fab.innerHTML = `🧠 "${sel.slice(0,30)}…" — Ask Arya`;
      } else {
        fab.innerHTML = '🧠 Samjha nahi?';
      }
    });
  };

  /* ── Q6: Portfolio Risk Check ────────────────────────────────────────────── */
  /**
   * @param {object[]} holdings — [{ symbol, name, value, weight, gain_pct }]
   * @param {Element}  anchorEl — insert panel here
   */
  AryaAI.portfolioRisk = async function (holdings, anchorEl) {
    const panel = _createPanel('arya-portfolio-panel',
      '🧠 Arya Risk Check', 'AI analysis of concentration, overlap & risk');

    if (anchorEl) anchorEl.insertAdjacentElement('afterend', panel);

    const holdingStr = (holdings || []).slice(0, 15)
      .map(h => `${h.symbol || h.name}: ₹${Number(h.value||0).toLocaleString('en-IN')} (${h.weight||0}% weight, ${h.gain_pct||0}% gain)`)
      .join('\n');

    const prompt = `
Portfolio holdings:
${holdingStr}

Identify the top 3 risks in this portfolio with Indian market context.
For each risk give: the problem, why it matters, and one concrete fix.
Keep it direct and actionable. 4-6 sentences total.
`.trim();

    // Store holdings data safely to avoid inline JSON in onclick
    const _portRefreshKey = '_aryaPortData_' + Date.now();
    window[_portRefreshKey] = holdings;
    await _streamIntoPanel(
      panel, BASE_SYSTEM, prompt,
      `<button class="arya-ai-btn arya-ai-btn-ghost" data-rk="${_portRefreshKey}" onclick="AryaAI.portfolioRisk(window[this.dataset.rk])">🔄 Re-analyse</button>
       <button class="arya-ai-btn arya-ai-btn-primary" onclick="AryaAI._speak(document.querySelector('#arya-portfolio-panel .arya-ai-body').textContent)">🔊 Speak</button>`
    );
  };

  /* ── Q7: Pre-Trade Clearance Check ──────────────────────────────────────── */
  /**
   * Show a 3-question emotional clearance modal before a trade.
   * @param {object} tradeData — { symbol, side, size, todayPnl, lastTradeResult }
   * @param {function} onApproved — called if score ≥ 40 and user confirms
   * @param {function} onRejected — called if score < 40 or user cancels
   */
  AryaAI.preTradeClearance = function (tradeData, onApproved, onRejected) {
    _injectCSS();

    let modal = document.getElementById('arya-pretrade-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'arya-pretrade-modal';
      modal.className = 'hidden';
      modal.innerHTML = `
        <div class="arya-pretrade-box">
          <div style="text-align:center;margin-bottom:8px;">
            <div style="font-size:24px;">🧠</div>
            <div style="font-weight:800;font-size:18px;color:#fff;margin-top:6px;">Pre-Trade Clearance</div>
            <div style="font-size:13px;color:rgba(255,255,255,.5);margin-top:4px;">3 sawaal — 30 seconds — bachaenge hazar</div>
          </div>

          <div id="ptc-questions" style="margin-top:20px;display:flex;flex-direction:column;gap:14px;">
            <!-- Questions injected dynamically -->
          </div>

          <div id="ptc-score-section" style="display:none;text-align:center;margin-top:20px;">
            <div id="ptc-score" class="arya-pretrade-score">–</div>
            <div id="ptc-verdict" style="font-size:15px;font-weight:700;color:#fff;margin-top:8px;"></div>
            <div id="ptc-advice" style="font-size:13px;color:rgba(255,255,255,.6);margin-top:6px;line-height:1.6;"></div>
          </div>

          <div style="margin-top:20px;display:flex;gap:10px;">
            <button id="ptc-evaluate" class="arya-ai-btn arya-ai-btn-primary" style="flex:1;padding:12px;font-size:14px;">
              Evaluate Karo →
            </button>
            <button id="ptc-cancel" class="arya-ai-btn arya-ai-btn-ghost" style="padding:12px 16px;font-size:14px;">
              Cancel Trade
            </button>
          </div>
          <div style="margin-top:10px;display:none" id="ptc-proceed-row">
            <button id="ptc-proceed" class="arya-ai-btn arya-ai-btn-primary" style="width:100%;padding:12px;font-size:14px;background:linear-gradient(135deg,#22c55e,#16a34a);">
              ✅ Trade Le Lo — Green Light
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const qs = [
      {
        id:   'ptc_q1',
        text: `Last trade kaisa gaya tha? ${tradeData?.lastTradeResult ? `(${tradeData.lastTradeResult})` : ''}`,
        options: [
          { label: '✅ Profitable tha',   score: 30 },
          { label: '↔️ Breakeven tha',    score: 20 },
          { label: '❌ Loss hua tha',      score: 5  },
          { label: '🔥 Bada loss hua tha', score: 0  },
        ]
      },
      {
        id:   'ptc_q2',
        text: `Aaj ka mood kaisa hai?`,
        options: [
          { label: '😎 Calm & focused',          score: 40 },
          { label: '😊 Theek hai, normal hai',    score: 30 },
          { label: '😤 Frustrated / anxious',     score: 10 },
          { label: '😡 Gussa hai / revenge mode', score: 0  },
        ]
      },
      {
        id:   'ptc_q3',
        text: `Aaj pehle se kitne trades le liye?`,
        options: [
          { label: '0 — pehla trade hai',  score: 30 },
          { label: '1-2 trades',           score: 25 },
          { label: '3-4 trades',           score: 10 },
          { label: '5+ trades ho gaye',    score: 0  },
        ]
      }
    ];

    const qContainer = modal.querySelector('#ptc-questions');
    qContainer.innerHTML = '';
    qs.forEach(q => {
      const div = document.createElement('div');
      div.innerHTML = `
        <div style="font-size:13px;font-weight:600;color:rgba(255,255,255,.8);margin-bottom:8px;">${q.text}</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${q.options.map((o,i) => `
            <label style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.1);cursor:pointer;transition:background .15s;">
              <input type="radio" name="${q.id}" value="${o.score}" style="accent-color:#00ff88;">
              <span style="font-size:13px;color:rgba(255,255,255,.75);">${o.label}</span>
            </label>
          `).join('')}
        </div>
      `;
      qContainer.appendChild(div);
    });

    modal.classList.remove('hidden');

    modal.querySelector('#ptc-cancel').onclick = () => {
      modal.classList.add('hidden');
      if (onRejected) onRejected('cancelled');
    };

    modal.querySelector('#ptc-evaluate').onclick = async () => {
      const answers = qs.map(q => {
        const checked = modal.querySelector(`input[name="${q.id}"]:checked`);
        return checked ? parseInt(checked.value) : null;
      });

      if (answers.some(a => a === null)) {
        // Inline shake — no alert() that blocks the UI thread
        const btn = modal.querySelector('#ptc-evaluate');
        const origText = btn.textContent;
        btn.textContent = '⚠️ Sabhi sawaalon ka jawab do!';
        btn.style.background = 'linear-gradient(135deg,#ef4444,#b91c1c)';
        setTimeout(() => {
          btn.textContent = origText;
          btn.style.background = '';
        }, 2000);
        return;
      }

      const total = answers.reduce((s, v) => s + v, 0);
      const max   = 100;  // 30+40+30

      const scoreEl   = modal.querySelector('#ptc-score');
      const verdictEl = modal.querySelector('#ptc-verdict');
      const adviceEl  = modal.querySelector('#ptc-advice');

      scoreEl.textContent = total;
      modal.querySelector('#ptc-score-section').style.display = '';
      modal.querySelector('#ptc-evaluate').style.display = 'none';

      let color, verdict, advice;
      if (total >= 70) {
        color = 'green';
        verdict = '🟢 Green Light — Trade le sakte ho';
        advice  = 'Mind clear hai, execution solid rahegi. Plan pe stick raho.';
      } else if (total >= 40) {
        color = 'yellow';
        verdict = '🟡 Caution Mode — Half position lo';
        advice  = `Position size aadha karo. Stop loss pehle set karo, then enter. ${tradeData?.symbol ? tradeData.symbol + ' mein' : ''} tight stop lagana.`;
      } else {
        color = 'red';
        verdict = '🔴 Red Light — Aaj mat lo trade';
        advice  = 'Emotional state optimal nahi hai. Revenge trade ya FOMO pattern detect hua. Kal fresh mind se analyze karo.';
      }

      scoreEl.className = `arya-pretrade-score ${color}`;
      verdictEl.textContent = verdict;

      // Stream personalized advice from Ollama
      const tradeSummary = `Symbol: ${tradeData?.symbol||'unknown'}, Side: ${tradeData?.side||'unknown'}, Today P&L: ${tradeData?.todayPnl||0}`;
      const aiPrompt = `Pre-trade score: ${total}/100. ${tradeSummary}. In ONE sentence of Hinglish, give specific advice for this trader right now.`;

      adviceEl.innerHTML = advice + '<br><span class="arya-ai-cursor"></span>';
      const s = adviceEl.querySelector('span');
      try {
        await _ollamaStream(BASE_SYSTEM, aiPrompt, (tok, all) => { s.textContent = ' — ' + all; });
        s.classList.remove('arya-ai-cursor');
      } catch { s.remove(); }

      if (total >= 40) {
        modal.querySelector('#ptc-proceed-row').style.display = '';
        modal.querySelector('#ptc-proceed').onclick = () => {
          modal.classList.add('hidden');
          if (onApproved) onApproved({ score: total, color });
        };
      } else {
        if (onRejected) setTimeout(() => onRejected('low_score'), 2000);
      }
    };
  };

  /* ── Q4: News Sentiment ──────────────────────────────────────────────────── */
  /**
   * Fetch and display AI sentiment for a symbol on any page.
   * @param {string} symbol  — e.g. "RELIANCE", "NIFTY 50"
   * @param {Element} anchorEl — where to attach the badge
   */
  AryaAI.newsSentiment = async function (symbol, anchorEl) {
    _injectCSS();
    if (!anchorEl) return;

    const existing = anchorEl.querySelector('.arya-news-sentiment');
    if (existing) existing.remove();

    const wrapper = document.createElement('div');
    wrapper.className = 'arya-news-sentiment';
    wrapper.style.cssText = 'margin-top:10px;display:flex;flex-direction:column;gap:8px;';
    wrapper.innerHTML = `<span class="arya-ai-thinking" style="font-size:12px;">
      <span class="arya-ai-thinking-dot"></span><span class="arya-ai-thinking-dot"></span>
      <span class="arya-ai-thinking-dot"></span>
      <span style="margin-left:4px">Sentiment analyse ho raha hai…</span>
    </span>`;
    anchorEl.appendChild(wrapper);

    const prompt = `
Stock/Index: ${symbol}
Based on your training knowledge of ${symbol}'s recent trends, business model, and Indian market context:
1. Sentiment: BULLISH / BEARISH / NEUTRAL (pick one word first)
2. One-sentence reason
3. Key risk to watch
Keep it to 2-3 sentences total, natural Hinglish.
`.trim();

    try {
      let full = await _ollamaStream(BASE_SYSTEM, prompt, null);

      // Detect sentiment from response
      const upper = full.toUpperCase();
      const sentiment = upper.includes('BULLISH') ? 'bullish'
        : upper.includes('BEARISH') ? 'bearish' : 'neutral';
      const icon = sentiment === 'bullish' ? '📈' : sentiment === 'bearish' ? '📉' : '➡️';
      const label = sentiment.charAt(0).toUpperCase() + sentiment.slice(1);

      wrapper.innerHTML = `
        <span class="arya-sentiment-badge ${sentiment}">${icon} ${label}</span>
        <div style="font-size:13px;line-height:1.6;color:rgba(255,255,255,.7);">${full}</div>
      `;
    } catch {
      wrapper.innerHTML = '<span style="font-size:12px;color:rgba(255,255,255,0.58)">Sentiment offline</span>';
    }
  };

  /* ── Speak text via voiceagent (if connected) or speechSynthesis ────────── */
  AryaAI._speak = function (text) {
    if (!text) return;
    // Try voiceagent WS first
    if (window._bvWs && window._bvWs.readyState === 1) {
      window._bvWs.send(JSON.stringify({ type: 'text_input', text: 'Ye padho: ' + text.slice(0,400) }));
      return;
    }
    // Fallback — browser TTS
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text.slice(0, 500));
      utt.lang = 'en-IN';
      utt.rate = configuredVoiceSpeed();
      window.speechSynthesis.speak(utt);
    }
  };

  /* ── General ask ─────────────────────────────────────────────────────────── */
  /**
   * General-purpose ask — streams response and returns clean text.
   * @param {string}   prompt   — the question / task
   * @param {function} onToken  — optional streaming callback (tok, display) => void
   * @param {string}   system   — optional system prompt override (defaults to BASE_SYSTEM)
   */
  AryaAI.ask = async function (prompt, onToken, system) {
    return _ollamaStream(system || BASE_SYSTEM, prompt, onToken);
  };

  /* ── Status check ─────────────────────────────────────────────────────────── */
  AryaAI.isOnline = _ollamaOnline;

  /* ── Context access ─────────────────────────────────────────────────────── */
  /**
   * Returns the raw window.FINOS_USER_CONTEXT object (or null if not loaded).
   * Inline page scripts can call this to build rich personalised prompts.
   */
  AryaAI.getContext = function () {
    return window.FINOS_USER_CONTEXT || null;
  };

  /**
   * Returns a formatted, human-readable context block string.
   * Use this to manually inject user context into custom prompts:
   *   const ctx = AryaAI.getContextBlock();
   *   AryaAI.ask(`My question\n\nUser info:\n${ctx}`);
   */
  AryaAI.getContextBlock = function () {
    return _buildContextBlock();
  };

  /**
   * Returns a system prompt string that already includes full user context.
   * Pass this as the `system` param to AryaAI.ask() to avoid double-injecting.
   */
  AryaAI.getPersonalisedSystem = function (baseSystem) {
    return _systemWithContext(baseSystem || BASE_SYSTEM);
  };

  /**
   * Wait for finos-context.js to finish its Supabase enrichment, then call fn.
   * If context is already fully loaded, calls fn immediately.
   * Useful for page scripts that want DB-level data in their prompts.
   *
   * @param {function} fn  — called with the full context object
   * @param {number}   maxWait — ms before giving up and calling fn anyway (default 5000)
   */
  AryaAI.onContextReady = function (fn, maxWait = 5000) {
    const ctx = window.FINOS_USER_CONTEXT;
    if (ctx && ctx._sync_phase === 'full') {
      fn(ctx); return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) { settled = true; fn(window.FINOS_USER_CONTEXT || null); }
    }, maxWait);
    window.addEventListener('finos-context-ready', function handler(e) {
      if (e.detail?.phase === 'full' && !settled) {
        settled = true;
        clearTimeout(timer);
        window.removeEventListener('finos-context-ready', handler);
        fn(window.FINOS_USER_CONTEXT || null);
      }
    });
  };

  /* ══════════════════════════════════════════════════════════════════════════
     NEWS SUMMARIZER — calls /summarize on market intelligence Flask server
     Falls back to inline Ollama if Flask is offline.
  ══════════════════════════════════════════════════════════════════════════ */
  const _SUMMARIZE_URL  = 'http://127.0.0.1:5000/summarize';
  const _newsCache      = new Map();  // headline → {data, ts}
  const _NEWS_CACHE_TTL = 30 * 60 * 1000;  // 30 min

  /**
   * AryaAI.summarizeNews(headline, symbol?)
   * Returns { bullets[], sentiment_score, sentiment_label, retail_impact, related_stocks[] }
   * Falls back to a quick inline Ollama call if Flask /summarize is offline.
   */
  AryaAI.summarizeNews = async function (headline, symbol) {
    const cacheKey = (symbol || headline || '').slice(0, 80);
    const cached   = _newsCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < _NEWS_CACHE_TTL) return cached.data;

    // AbortController polyfill (works in all browsers)
    function _timedSignal(ms) {
      const c = new AbortController();
      setTimeout(() => c.abort(), ms);
      return c.signal;
    }

    // Try Flask /summarize first
    try {
      const resp = await fetch(_SUMMARIZE_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ symbol: symbol || 'Market', headline, news_items: headline ? [headline] : [] }),
        signal:  _timedSignal(10000),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.status === 'success') {
          _newsCache.set(cacheKey, { data, ts: Date.now() });
          return data;
        }
      }
    } catch { /* Flask offline — fall through to Ollama */ }

    // Ollama fallback — quick 2-sentence analysis
    try {
      const prompt = `News: "${headline}"\n\nIn JSON: {"bullets":["<point1>","<point2>","<point3>"],"sentiment_score":<-100 to 100>,"sentiment_label":"bullish|bearish|neutral","retail_impact":"<1 sentence for retail investor>","related_stocks":["<sym1>"]}\nReply ONLY with valid JSON.`;
      const raw = await _ollamaStream('You are a financial news analyst. Reply only with JSON.', prompt, null);
      try {
        const data = JSON.parse(raw.replace(/```json|```/g, '').trim());
        _newsCache.set(cacheKey, { data, ts: Date.now() });
        return data;
      } catch { return null; }
    } catch { return null; }
  };

  /**
   * AryaAI.renderNewsSummary(data, containerEl)
   * Renders a structured news summary card into containerEl.
   */
  AryaAI.renderNewsSummary = function (data, containerEl) {
    if (!data || !containerEl) return;
    const score  = data.sentiment_score || 0;
    const color  = score > 20 ? '#00ff88' : score < -20 ? '#ff4444' : '#ffb703';
    const label  = score > 20 ? `▲ BULLISH +${score}` : score < -20 ? `▼ BEARISH ${score}` : `→ NEUTRAL ${score}`;
    const bullets = (data.bullets || []).map(b =>
      `<div style="display:flex;gap:8px;margin-bottom:4px;"><span style="color:${color};flex-shrink:0;">•</span><span>${b}</span></div>`
    ).join('');
    const stocks = (data.related_stocks || []).map(s =>
      `<span style="padding:2px 8px;border-radius:10px;background:rgba(255,255,255,.06);color:rgba(255,255,255,.6);font-size:10px;">${s}</span>`
    ).join(' ');

    containerEl.innerHTML = `
      <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;
        color:${color};margin-bottom:8px;display:flex;align-items:center;gap:8px;">
        🧠 Arya Analysis
        <span style="padding:2px 10px;border-radius:12px;font-size:10px;font-weight:700;
          background:${color}18;border:1px solid ${color}40;color:${color};">${label}</span>
      </div>
      <div style="font-size:12px;color:rgba(255,255,255,.75);line-height:1.7;margin-bottom:8px;">${bullets}</div>
      ${data.retail_impact ? `<div style="font-size:11px;color:rgba(255,255,255,0.58);border-top:1px solid rgba(255,255,255,.06);padding-top:6px;margin-top:4px;">💡 ${data.retail_impact}</div>` : ''}
      ${stocks ? `<div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap;">${stocks}</div>` : ''}
    `;
  };

  /* ══════════════════════════════════════════════════════════════════════════
     AUTO-INIT — detect page type and self-configure
  ══════════════════════════════════════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', function () {
    const path = window.location.pathname;

    // Learn pages → inject Ask Arya button
    if (/learn-/.test(path)) {
      AryaAI.injectLearnButton();
    }
  });

  // Export
  global.AryaAI = AryaAI;

}(typeof window !== 'undefined' ? window : global));
