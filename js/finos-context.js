/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  FIN-OS CONTEXT COLLECTOR  v2                                        ║
 * ║  Collects the full financial profile of the logged-in user from      ║
 * ║  every available source and exposes it as window.FINOS_USER_CONTEXT. ║
 * ║                                                                      ║
 * ║  SECURITY PRINCIPLES:                                                ║
 * ║  • READ-ONLY — never writes to any database                          ║
 * ║  • User-bound — context is scoped to the authenticated Supabase UID  ║
 * ║  • Tab-scoped — stored in sessionStorage only (cleared on tab close)  ║
 * ║  • Local-only — only transmitted to localhost:8765 (voice agent)      ║
 * ║  • No external leak — Ollama runs locally; context never leaves device║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */
(function FinosContext() {
  'use strict';

  /* ── Config — use centralised supabase-config.js when available ─────────── */
  const SESSION_KEY    = 'FINOS_USER_CONTEXT';
  const DB_CACHE_KEY   = 'FINOS_DB_PROFILE';
  const REFRESH_MS     = 60_000;
  const SUPABASE_URL   = (window.FINOS_SB && window.FINOS_SB.url)
    ? window.FINOS_SB.url
    : 'https://oeapcyucnduhwpgxfknb.supabase.co';
  const SUPABASE_KEY   = (window.FINOS_SB && window.FINOS_SB.key)
    ? window.FINOS_SB.key
    : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9lYXBjeXVjbmR1aHdwZ3hma25iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyNjE1NjgsImV4cCI6MjA4MzgzNzU2OH0.kyuz385hM4X3j8CMBFfI83ZerorvlXrUDOipAHKDC7Q';

  /* ── Helpers ──────────────────────────────────────────────────────────── */
  const INCOME_MAP = { '0-25k': 15000, '25k-1L': 50000, '1L-2.5L': 150000, '2.5L+': 300000 };

  // A stored value whose shape differs from the fallback's (an object where a list is expected, a string, a number) is
  // treated as missing: callers do .slice / .some / .count on the result and a corrupt value used to crash every page.
  function safeJson(key, fallback) {
    let v;
    try { v = JSON.parse(localStorage.getItem(key)); } catch { return fallback; }
    if (v === null || v === undefined) return fallback;
    if (Array.isArray(fallback)) return Array.isArray(v) ? v : fallback;
    if (fallback && typeof fallback === 'object') return (v && typeof v === 'object' && !Array.isArray(v)) ? v : fallback;
    return v;
  }

  /* Same rules as FinosFacts.resolveIncome (js/finos-facts.js): an exact monthly income beats the profile bucket's midpoint, and a value
     above ₹10 crore a month is a typo, not a fact. This copy exists because finos-facts.js is not loaded on every page that loads
     this file; tests/facts.test.js checks the two agree. precision says whether the number is exact or only a bucket midpoint. */
  const MAX_MONTHLY_INCOME = 1e8;
  function resolveIncomeDetail() {
    const exact = parseFloat(localStorage.getItem('finos_monthly_income') || '0');
    if (exact > 0 && exact <= MAX_MONTHLY_INCOME) return { value: exact, precision: 'exact' };
    const rangeKey = localStorage.getItem('finos_income') || '';
    if (Object.prototype.hasOwnProperty.call(INCOME_MAP, rangeKey)) return { value: INCOME_MAP[rangeKey], precision: 'bucket_midpoint' };
    return { value: 0, precision: 'unknown' };
  }
  function resolveIncome() { return resolveIncomeDetail().value; }

  function moduleFromUrl(href) {
    try {
      const p = new URL(href).pathname.toLowerCase();
      if (p.includes('portfolio'))  return 'portfolio';
      if (p.includes('budget'))     return 'budget';
      if (p.includes('tax'))        return 'tax';
      if (p.includes('goal'))       return 'goals';
      if (p.includes('net-worth') || p.includes('networth')) return 'net_worth';
      if (p.includes('insurance'))  return 'insurance';
      if (p.includes('calculator')) return 'calculators';
      if (p.includes('simulator'))  return 'trading_simulator';
      if (p.includes('dashboard'))  return 'dashboard';
      if (p.includes('market'))     return 'markets';
      if (p.includes('news'))       return 'news';
      if (p.includes('onboarding')) return 'onboarding';
      if (p.includes('settings'))   return 'settings';
      if (p.includes('profile'))    return 'profile';
      if (p.includes('journal'))    return 'trade_journal';
    } catch {}
    return 'home';
  }

  /* ── Budget Tracker Collector (React finos-budget app) ─────────────────── */
  function collectBudgetTracker() {
    try {
      const txns   = safeJson('finos_transactions', []) || [];
      const income = resolveIncome();
      const goals  = safeJson('finos_goals',   [])      || [];
      const debts  = safeJson('finos_debts',   [])      || [];
      const subs   = safeJson('finos_subscriptions', []) || [];
      if (!txns.length && !income) return null;

      // Behaviour-based spending buckets
      const needs = txns.filter(t => (t.category||'').startsWith('need'))
                        .reduce((s,t) => s+(t.amount||0), 0);
      const wants = txns.filter(t => (t.category||'').startsWith('want')
                                  || (t.category||'').startsWith('debt'))
                        .reduce((s,t) => s+(t.amount||0), 0);
      const saves = txns.filter(t => (t.category||'').startsWith('save'))
                        .reduce((s,t) => s+(t.amount||0), 0);
      const total        = needs + wants + saves;
      // Use declared savings rate from localStorage when transaction data is sparse
      // (< 10 transactions) — prevents 99% savings rate from 1 logged entry
      const declaredSR = safeJson('finos_savings_rate', 0) || 0;
      const txnDerivedSR = income > 0 ? +((income - total) / income * 100).toFixed(1) : 0;
      const savings_rate = txns.length >= 10 ? txnDerivedSR : (declaredSR || txnDerivedSR);

      // Top spend categories
      const catMap = {};
      txns.forEach(t => {
        const k = t.type || t.label || t.category || 'Other';
        catMap[k] = (catMap[k] || 0) + (t.amount || 0);
      });
      const top_categories = Object.entries(catMap)
        .sort((a,b) => b[1]-a[1]).slice(0,5)
        .map(([cat,amt]) => ({
          cat,
          amt: Math.round(amt),
          category: cat,
          amount: Math.round(amt),
        }));

      // Goals with progress
      const goals_summary = goals.slice(0,6).map(g => ({
        name:            g.name,
        emoji:           g.emoji || null,
        target:          g.target,
        current:         g.current,
        progress:        g.target > 0 ? Math.round(g.current/g.target*100) : 0,
        progress_pct:    g.target > 0 ? Math.round(g.current/g.target*100) : 0,
        deadline_months: g.deadlineMonths || null,
        priority:        g.priority || null,
      }));

      // Debts
      const debts_summary = debts.slice(0,6).map(d => ({
        name:        d.name || d.label || d.type || 'Debt',
        amount:      d.amount || d.balance || 0,
        rate:        d.rate   || d.interest_rate || null,
        min_payment: d.minPayment || null,
      }));

      // Subscription ghost taxes
      const sub_drain = subs.reduce((s,x) => s+(x.amount||x.cost||0), 0);

      // Budget health (from constants.js formula)
      const health = Math.max(0, Math.min(100,
        100
        - Math.max(0, Math.round(total/income*100) - 80)
        - Math.max(0, Math.round(wants/income*100) - 30)
      ));

      // FIRE number from this data
      const monthly_expenses = total;
      const monthly_savings  = Math.max(0, income - total);
      const fire_number      = monthly_expenses * 12 * 25; // 4% SWR
      const fire_years       = monthly_savings > 0
        ? +((Math.log(fire_number / (monthly_savings * 12) + 1)
             / Math.log(1.07)).toFixed(1))
        : null;

      return {
        income_monthly:      income,
        income_precision:    resolveIncomeDetail().precision,   // 'bucket_midpoint' means show "about"
        spent_total:         Math.round(total),
        needs:               Math.round(needs),
        wants:               Math.round(wants),
        saves:               Math.round(saves),
        savings_rate,
        top_categories,
        goals:               goals_summary,
        debts:               debts_summary,
        total_debt:          Math.round(debts.reduce((s,d)=>s+(d.amount||d.balance||0),0)),
        subscription_drain:  Math.round(sub_drain),
        subscription_count:  subs.length,
        subscriptions:       subs.slice(0,8).map(s=>({
                               name:   s.name||s.label,
                               amount: s.amount||s.cost||0,
                             })),
        budget_health:       income > 0 ? health : null,
        tx_count:            txns.length,
        // Use stored FIRE number if available (more accurate than transaction-derived)
        fire_number:         safeJson('finos_fire_number', 0) || (fire_number > 0 ? Math.round(fire_number) : null),
        fire_years_estimate: safeJson('finos_fire_years', 0)  || fire_years,
        fire_percent:        safeJson('finos_fire_percent', 0) || null,
      };
    } catch (e) {
      return null;
    }
  }

  /* ── Trade Journal Collector (TradeBook Pro) ─────────────────────────── */
  function collectTradeJournal() {
    try {
      const trades   = safeJson('tradebook_trades',   []) || [];
      const settings = safeJson('tradebook_settings', {}) || {};
      if (!trades.length) return null;

      const net      = t => parseFloat(t.net) || 0;
      const totalPnl = trades.reduce((s,t) => s+net(t), 0);
      const wins     = trades.filter(t => net(t) > 0);
      const losses   = trades.filter(t => net(t) < 0);
      const winRate  = trades.length
        ? +(wins.length/trades.length*100).toFixed(1) : 0;
      const avgWin   = wins.length
        ? Math.round(wins.reduce((s,t)=>s+net(t),0)/wins.length) : 0;
      const avgLoss  = losses.length
        ? Math.round(Math.abs(losses.reduce((s,t)=>s+net(t),0))/losses.length) : 0;
      const grossW   = wins.reduce((s,t)=>s+net(t),0);
      const grossL   = Math.abs(losses.reduce((s,t)=>s+net(t),0));
      const pf       = grossL > 0 ? +(grossW/grossL).toFixed(2) : null;

      // Per-symbol breakdown
      const symMap = {};
      trades.forEach(t => {
        if (!t.symbol) return;
        symMap[t.symbol] = (symMap[t.symbol]||0) + net(t);
      });
      const top_symbols = Object.entries(symMap)
        .sort((a,b) => b[1]-a[1]).slice(0,5)
        .map(([sym,pnl]) => ({ sym, symbol: sym, pnl: Math.round(pnl) }));

      // Max drawdown
      let equity=0, peak=0, maxDD=0;
      [...trades].sort((a,b)=>(a.date||'').localeCompare(b.date||''))
        .forEach(t => { equity+=net(t); peak=Math.max(peak,equity); maxDD=Math.max(maxDD,peak-equity); });

      // Current streak
      const recent = [...trades].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
      let streak=0, streakType='';
      for (const t of recent) {
        const sign = net(t)>0?'W': net(t)<0?'L': null;
        if (!sign) break;
        if (!streakType) { streakType=sign; streak=1; }
        else if (sign===streakType) streak++;
        else break;
      }

      // Best/worst symbol
      const sorted_syms = Object.entries(symMap).sort((a,b)=>b[1]-a[1]);
      const best_symbol  = sorted_syms[0]   ? { sym: sorted_syms[0][0],   pnl: Math.round(sorted_syms[0][1])   } : null;
      const worst_symbol = sorted_syms.slice(-1)[0] ? { sym: sorted_syms.slice(-1)[0][0], pnl: Math.round(sorted_syms.slice(-1)[0][1]) } : null;
      const normalizeSymbol = item => item ? {
        sym: item.sym,
        symbol: item.sym,
        pnl: item.pnl,
      } : null;

      // Recent 5 trades
      const recent5 = recent.slice(0,5).map(t => ({
        date:    t.date,
        symbol:  t.symbol,
        type:    t.type,
        net:     Math.round(net(t)),
        setup:   t.strategy || t.setup || null,
      }));

      return {
        total_trades:   trades.length,
        total_pnl:      Math.round(totalPnl),
        win_rate:       winRate,
        avg_win:        avgWin,
        avg_loss:       avgLoss,
        profit_factor:  pf,
        max_drawdown:   Math.round(maxDD),
        best_symbol:    normalizeSymbol(best_symbol),
        worst_symbol:   normalizeSymbol(worst_symbol),
        top_symbols,
        current_streak: streak ? `${streak} ${streakType==='W'?'wins':'losses'}` : null,
        streak_count:   streak || 0,
        streak_type:    streakType === 'W' ? 'wins' : streakType === 'L' ? 'losses' : null,
        recent_trades:  recent5,
        capital:        settings.capital       || null,
        weekly_target:  settings.weeklyTarget  || null,
      };
    } catch (e) {
      return null;
    }
  }

  /* ── Phase 1 — Synchronous (instant, no network) ─────────────────────── */
  function collectSync() {
    const settings   = safeJson('FINOS_SYS_SETTINGS', {});
    const onboarding = safeJson('finos_profile', null);
    const dna        = safeJson('FINOS_CORE_DNA', null);
    const dbProfile  = safeJson(DB_CACHE_KEY, null);  // cached from last login

    /* Page-specific financial data
       Individual pages should expose these globals before this script runs.
       Format: window.FINOS_PAGE_DATA = { module:'portfolio', summary:{...}, items:[...] }
       Any page can also set specific globals: window.FINOS_PORTFOLIO_DATA etc.  */
    const pageData = {
      portfolio:  window.FINOS_PORTFOLIO_DATA  || null,
      budget:     window.FINOS_BUDGET_DATA     || null,
      goals:      window.FINOS_GOALS_DATA      || null,
      net_worth:  window.FINOS_NETWORTH_DATA   || null,
      tax:        window.FINOS_TAX_DATA        || null,
      insurance:  window.FINOS_INSURANCE_DATA  || null,
      journal:    window.FINOS_JOURNAL_DATA    || null,
      calculator: window.FINOS_CALC_DATA       || null,
      custom:     window.FINOS_PAGE_DATA       || null,  // catch-all for any page
    };
    // Strip null values to keep context compact
    Object.keys(pageData).forEach(k => { if (pageData[k] === null) delete pageData[k]; });

    // Watchlist
    const watchlist = safeJson('qs_watchlist', null);

    // Focus/habit history (last 7 entries only — don't bloat context)
    const focusHistory = (safeJson('finos_focus_history', []) || []).slice(-7);

    // Session engagement tracking (written by finos-personalization.js)
    const _streak = safeJson('finos_streak', { count: 0, lastDate: null, longestStreak: 0 });
    const _sessionMeta = (() => {
      const key = 'finos_session_meta';
      let meta = safeJson(key, { count: 0, firstDate: null });
      const today = new Date().toDateString();
      if (meta.lastDate !== today) {
        meta.count = (meta.count || 0) + 1;
        if (!meta.firstDate) meta.firstDate = today;
        meta.lastDate = today;
        try { localStorage.setItem(key, JSON.stringify(meta)); } catch {}
      }
      return meta;
    })();

    // Learning progress — modules completed + quiz scores
    const learnedModules = safeJson('finos_learned_modules', {}) || {};
    const quizScores     = safeJson('finos_learn_quiz_scores', {}) || {};
    const learningProfile = {
      completed_modules: Object.keys(learnedModules),
      quiz_scores:       quizScores,
      knowledge_gaps:    (() => {
        // Modules with quiz score < 67% or never taken = knowledge gaps
        const allModules = ['equity','mutual_funds','etf','debt','fno','fundamental','technical','insurance','tax','crypto','commodity','forex','analysis','indicators','money_market','metrics'];
        return allModules.filter(m => !learnedModules[m] || (quizScores[m]?.score || 0) < 67);
      })(),
    };

    const ctx = {
      _version:      2,
      _user_id:      null,         // set after Supabase check
      _collected_at: Date.now(),
      _sync_phase:   'partial',    // 'partial' | 'full'
      _page_module:  moduleFromUrl(window.location.href),

      /* ── Identity (filled by Supabase) ── */
      identity: {
        name:         dbProfile?.full_name  || localStorage.getItem('finos_username') || null,
        email:        null,
        uid:          null,
        life_stage:   dbProfile?.life_stage || null,
        income_range: dbProfile?.income_range || null,
        mindset:      dbProfile?.mindset    || null,
        financial_dna:dbProfile?.financial_dna || (dna?.archetype) || null,
        interests:    dbProfile?.interests  || null,
        phone:        dbProfile?.phone      || null,
        city:         dbProfile?.city       || null,
        curiosity:    dbProfile?.curiosity_query || null,
      },

      /* ── DB profile (full row from Supabase profiles table) ── */
      profile: dbProfile,

      /* ── Onboarding answers (6 questions from onboarding.html) ── */
      onboarding,

      /* ── Financial DNA (FINOS_CORE_DNA) ── */
      dna,

      /* ── System settings (language, persona, theme, etc.) ── */
      settings: {
        language:     settings.aiLang        || 'hinglish',
        persona:      settings.aiPersona     || 'bhai',
        currency:     settings.currency      || 'INR',
        numberFormat: settings.numberFormat  || 'indian',
        riskLevel:    settings.riskLevel     || null,
        autoTax:      settings.autoTax       || false,
        showReturn:   settings.showReturn    !== false,
      },

      /* ── Current page ── */
      page: {
        url:    window.location.href,
        title:  document.title,
        module: moduleFromUrl(window.location.href),
      },

      /* ── Live financial data from the current page ── */
      financial: Object.keys(pageData).length ? pageData : null,

      /* ── Other signals ── */
      watchlist:        watchlist && watchlist.length ? watchlist.slice(0, 20) : null,
      focus_history:    focusHistory.length ? focusHistory : null,
      learning_profile: Object.keys(learningProfile.completed_modules).length || Object.keys(quizScores).length ? learningProfile : null,

      /* ── Cross-app data (budget tracker + trade journal) ── */
      budget_tracker: collectBudgetTracker(),
      trade_journal:  collectTradeJournal(),

      /* ── Tracker suite (Phase 28-33: net worth, tax, insurance, goals, calendar) ── */
      tracker_suite: (function() {
        try {
          const gs  = k => parseFloat(localStorage.getItem(k) || '0') || 0;
          const ins = safeJson('finos_insurance_policies', []) || [];
          const nxt = (() => {
            try {
              const e = window.FinosTaxDates && window.FinosTaxDates.next();   // rule-based; null only if the script failed to load
              return e ? e.date : null;
            } catch { return null; }
          })();
          return {
            equity_value:     gs('finos_portfolio_value'),
            sip_value:        gs('finos_sip_value'),
            fd_value:         gs('finos_fd_value'),
            gold_value:       gs('finos_gold_value'),
            property_value:   gs('finos_property_value'),
            crypto_value:     gs('finos_crypto_value'),
            cash_value:       gs('finos_cash_value'),
            epf_value:        gs('finos_epf_value'),
            epf_projected:    gs('finos_epf_projected'),
            epf_pension:      gs('finos_epf_pension'),
            nps_value:        gs('finos_nps_value'),
            nps_projected:    gs('finos_nps_projected'),
            nps_annual_tax:   gs('finos_nps_annual_tax'),
            emergency_fund:           gs('finos_emergency_fund'),
            emergency_months_covered: gs('finos_emergency_months_covered'),
            salary_ctc:               gs('finos_salary_ctc'),
            salary_take_home:         gs('finos_salary_take_home'),
            salary_hra_exempt:        gs('finos_salary_hra_exempt'),
            ppf_value:                gs('finos_ppf_value'),
            ppf_80c:                  gs('finos_ppf_80c'),
            retire_corpus:            gs('finos_retire_corpus'),
            retire_required:          gs('finos_retire_required'),
            retire_gap:               gs('finos_retire_gap'),
            retire_monthly_income:    gs('finos_retire_monthly_income'),
            passive_income_mo:        gs('finos_passive_total_mo'),
            passive_coverage:         gs('finos_passive_coverage'),
            rebalance_needed:         localStorage.getItem('finos_rebalance_needed') === '1',
            goals_total_sip:          gs('finos_goals_total_sip'),
            sip_stepup_corpus:        gs('finos_sip_stepup_corpus'),
            sip_flat_corpus:          gs('finos_sip_flat_corpus'),
            sip_stepup_gain:          gs('finos_sip_stepup_gain'),
            life_cover_needed:        gs('finos_life_cover_needed'),
            life_cover_hlv:           gs('finos_life_cover_hlv'),
            harvest_tax_saved:        gs('finos_harvest_tax_saved'),
            harvest_ltcg_net:         gs('finos_harvest_ltcg_net'),
            cibil_score:              gs('finos_cibil_score'),
            credit_util_pct:          gs('finos_credit_util_pct'),
            credit_health:            localStorage.getItem('finos_credit_health') || null,
            home_loan_emi:            gs('finos_home_loan_emi'),
            home_loan_total_interest: gs('finos_home_loan_total_interest'),
            windfall_allocated:       gs('finos_windfall_allocated'),
            total_assets:     gs('finos_portfolio_value') + gs('finos_mf_import_value') + gs('finos_sip_value') + gs('finos_fd_value')
                            + gs('finos_gold_value')      + gs('finos_property_value') + gs('finos_crypto_value')
                            + gs('finos_cash_value')      + gs('finos_epf_value')      + gs('finos_nps_value')
                            + gs('finos_ppf_value'),
            fire_percent:     gs('finos_fire_percent'),
            tax_regime:       localStorage.getItem('finos_tax_best_regime') || null,
            tax_liability:    gs('finos_tax_liability'),
            s80c_used:        gs('finos_80c_used'),
            s80c_gap:         gs('finos_80c_gap'),
            ins_count:        ins.length,
            has_health_ins:   ins.some(p => /health/i.test(p.type||p.category||'')),
            has_life_ins:     ins.some(p => /life|term/i.test(p.type||p.category||'')),
            goals_sip_req:    gs('finos_goals_monthly_sip'),
            goals_count:      parseInt(localStorage.getItem('finos_goals_count') || '0') || 0,
            goals_feasibility:gs('finos_goals_feasibility'),
            monthly_income:   gs('finos_monthly_income'),
            monthly_expense:  gs('finos_monthly_expense'),
            savings_rate:     gs('finos_savings_rate'),
            health_score:     gs('finos_health_score'),
            health_tier:      (safeJson('finos_health_score_detail', null) || {}).tier || null,
            next_tax_event:   nxt,
          };
        } catch (_) { return null; }
      })(),

      /* ── Behavioral intelligence (from DNA quiz + debt tracker) ── */
      behavioral: (function() {
        const primaryBias   = localStorage.getItem('finos_primary_bias') || null;
        const debtRaw       = safeJson('finos_behavioral_debt_annual', null);
        const dnaHistory    = safeJson('FINOS_DNA_HISTORY', []);
        const taxSavings    = safeJson('finos_tax_savings', null);
        const finosScore    = safeJson('finos_health_score_detail', null);
        return {
          primary_bias:          primaryBias,
          annual_bias_cost:      debtRaw?.total_annual || 0,
          compounded_5yr_cost:   debtRaw?.compounded_5yr || 0,
          bias_breakdown:        debtRaw ? { primary: debtRaw.primary, secondary: debtRaw.secondary } : null,
          dna_history_count:     dnaHistory.length,
          dna_evolution:         dnaHistory.slice(-3),  // last 3 scans for trend
          tax_savings_potential: taxSavings?.potential || 0,
          finos_score:           finosScore?.total || null,
          finos_tier:            finosScore?.tier || null,
        };
      })(),

      /* ── Household / couple context ── */
      household: (function() {
        const linked = localStorage.getItem('finos_couple_linked');
        if (!linked) return null;
        return {
          partner_name:         linked,
          partner_net_worth:    Number(localStorage.getItem('finos_partner_net_worth')) || 0,
          partner_savings_rate: Number(localStorage.getItem('finos_partner_savings_rate')) || 0,
          combined_net_worth:   (Number(localStorage.getItem('finos_net_worth')) || 0) +
                                (Number(localStorage.getItem('finos_partner_net_worth')) || 0),
        };
      })(),

      /* ── Engagement & session history ── */
      engagement: {
        streak_days:     _streak.count    || 0,
        longest_streak:  _streak.longestStreak || 0,
        last_active:     _streak.lastDate  || null,
        total_sessions:  _sessionMeta.count || 0,
        member_since:    _sessionMeta.firstDate || null,
        days_since_first: _sessionMeta.firstDate
          ? Math.floor((Date.now() - new Date(_sessionMeta.firstDate).getTime()) / 86400000)
          : 0,
      },
    };

    /* Restore identity from previous full sync stored in sessionStorage */
    try {
      const cached = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (cached && cached._user_id) {
        ctx._user_id      = cached._user_id;
        ctx.identity.uid  = cached._user_id;
        ctx.identity.email= cached.identity?.email  || null;
        if (!ctx.identity.name && cached.identity?.name) ctx.identity.name = cached.identity.name;
        if (!ctx.profile   && cached.profile)  ctx.profile = cached.profile;
        ctx._sync_phase   = cached._sync_phase || 'partial';
      }
    } catch {}

    return ctx;
  }

  /* ── Phase 2 — Async Supabase enrichment ──────────────────────────────── */
  let _sbClient = null;
  async function enrichFromSupabase(ctx) {
    try {
      /* Prefer the already-initialised client from the page, otherwise create one.
         Using window.supabase (the CDN global) if available.                       */
      let client = _sbClient;
      if (client) { /* reuse — createClient() per call spawns a new auth listener each time */ }
      else if (window.supabase && typeof window.supabase.createClient === 'function') {
        client = _sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      } else if (window._supabaseClient) {
        // Some pages store their client instance here
        client = window._supabaseClient;
      }
      if (!client) return ctx;

      window.FinosAccessToken = async () => (await client.auth.getSession()).data.session?.access_token || null;
      const { data: { session } } = await client.auth.getSession();
      if (!session) {
        if (!ctx._user_id) return ctx;
        // signed out since this tab cached the identity: forget it (a shared computer must not show the last person)
        try { sessionStorage.removeItem(SESSION_KEY); } catch {}
        if (window.FINOS_USER_CONTEXT) delete window.FINOS_USER_CONTEXT._user_id;
        return collectSync();
      }

      const user = session.user;

      /* SECURITY: bind this context to the authenticated user */
      ctx._user_id         = user.id;
      ctx._sync_phase      = 'full';
      ctx.identity.uid     = user.id;
      ctx.identity.email   = user.email;
      ctx.identity.name    = ctx.identity.name
                             || user.user_metadata?.full_name
                             || user.email?.split('@')[0]
                             || null;
      ctx.identity.provider     = user.app_metadata?.provider || 'email';
      ctx.identity.verified     = user.email_confirmed_at     != null;
      ctx.identity.member_since = user.created_at ? user.created_at.slice(0, 10) : null;

      /* Fetch full profile row from DB */
      const { data: dbProfile, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!error && dbProfile) {
        ctx.profile = dbProfile;

        /* Enrich identity from DB */
        ctx.identity.name         = ctx.identity.name || dbProfile.full_name || null;
        ctx.identity.life_stage   = dbProfile.life_stage   || ctx.identity.life_stage;
        ctx.identity.income_range = dbProfile.income_range || ctx.identity.income_range;
        ctx.identity.mindset      = dbProfile.mindset      || ctx.identity.mindset;
        ctx.identity.financial_dna= dbProfile.financial_dna|| ctx.identity.financial_dna;
        ctx.identity.interests    = dbProfile.interests    || ctx.identity.interests;
        ctx.identity.phone        = dbProfile.phone        || ctx.identity.phone;
        ctx.identity.city         = dbProfile.city         || ctx.identity.city;
        ctx.identity.curiosity    = dbProfile.curiosity_query || ctx.identity.curiosity;

        /* Cache for next tab open (so partial phase is already enriched) */
        try { localStorage.setItem(DB_CACHE_KEY, JSON.stringify(dbProfile)); } catch {}
      }

      /* Fetch transactions / goals / holdings */
      await _fetchFinancialRecords(client, user.id, ctx).catch(e => console.debug('[FIN-OS Context] Records fetch:', e.message));

      /* Health-score summary (alert engine) + top news headlines are independent — fetch together */
      await Promise.all([
        _fetchHealthScore(user.id, ctx).catch(e => console.debug('[FIN-OS Context] Health score fetch:', e.message)),
        _fetchNewsHeadlines(ctx).catch(e => console.debug('[FIN-OS Context] News fetch:', e.message)),
      ]);

    } catch (err) {
      // Non-fatal — page may not have Supabase loaded
      console.debug('[FIN-OS Context] Supabase enrich skipped:', err.message);
    }

    return ctx;
  }

  /* ── Fetch additional financial records from Supabase ─────────────────── */
  async function _fetchFinancialRecords(client, uid, ctx) {
    /* These are best-effort — if the table doesn't exist we just skip it */
    // Clear the page-local analytics data before starting a new account lookup. Without
    // this, a successful empty result (or a query failure) could leave the previous
    // account's holdings visible in a long-lived tab.
    window.FINOS_PORTFOLIO_ANALYTICS_HOLDINGS = [];
    window.FINOS_PORTFOLIO_ANALYTICS_STATUS = { status: 'loading', userId: uid };
    const [txResult, goalsResult, holdingsResult] = await Promise.allSettled([
      client.from('transactions').select('category,amount,date,type').eq('user_id', uid)
            .order('date', { ascending: false }).limit(50),
      client.from('goals').select('*').eq('user_id', uid),
      client.from('holdings').select('symbol,asset_type,name,quantity,avg_price,current_price').eq('user_id', uid),
    ]);

    if (!ctx.financial) ctx.financial = {};

    if (txResult.status === 'fulfilled' && txResult.value.data?.length) {
      const txs = txResult.value.data;
      /* Summarise by category */
      const summary = {};
      let totalIn = 0, totalOut = 0;
      txs.forEach(t => {
        if (t.type === 'income') totalIn  += Number(t.amount) || 0;
        else                    totalOut += Number(t.amount) || 0;
        if (t.category) summary[t.category] = (summary[t.category] || 0) + (Number(t.amount) || 0);
      });
      ctx.financial.transactions = {
        count: txs.length,
        total_income: totalIn,
        total_expense: totalOut,
        net: totalIn - totalOut,
        top_categories: Object.entries(summary)
          .sort((a, b) => b[1] - a[1]).slice(0, 5)
          .map(([cat, amt]) => ({ cat, amt })),
      };
    }

    if (goalsResult.status === 'fulfilled' && goalsResult.value.data?.length) {
      ctx.financial.goals = goalsResult.value.data.map(g => ({
        name:       g.name || g.goal_name,
        target:     g.target_amount,
        saved:      g.current_amount,
        deadline:   g.target_date,
        progress:   g.target_amount
                      ? Math.round((g.current_amount / g.target_amount) * 100)
                      : null,
      }));
    }

    if (holdingsResult.status === 'fulfilled' && !holdingsResult.value.error && Array.isArray(holdingsResult.value.data)) {
      const holdings = holdingsResult.value.data;
      // Keep the full, page-local set for the authenticated portfolio analytics view. The
      // compact user context below remains capped because it is also consumed by Arya.
      window.FINOS_PORTFOLIO_ANALYTICS_HOLDINGS = holdings;
      window.FINOS_PORTFOLIO_ANALYTICS_STATUS = { status: 'ready', userId: uid };
      let totalValue = 0, totalCost = 0;
      holdings.forEach(h => {
        if (!h || typeof h !== 'object' || typeof h.quantity === 'boolean') return;
        const quantity = Number(h.quantity);
        const currentPrice = h.current_price == null || h.current_price === '' || typeof h.current_price === 'boolean' ? NaN : Number(h.current_price);
        const avgPrice = h.avg_price == null || h.avg_price === '' || typeof h.avg_price === 'boolean' ? NaN : Number(h.avg_price);
        if (!Number.isFinite(quantity) || quantity < 0) return;
        if (Number.isFinite(currentPrice) && currentPrice >= 0) {
          const currentValue = quantity * currentPrice;
          if (Number.isFinite(currentValue) && Number.isFinite(totalValue + currentValue)) totalValue += currentValue;
        }
        if (Number.isFinite(avgPrice) && avgPrice >= 0) {
          const costValue = quantity * avgPrice;
          if (Number.isFinite(costValue) && Number.isFinite(totalCost + costValue)) totalCost += costValue;
        }
      });
      ctx.financial.portfolio = {
        total_value: Math.round(totalValue),
        total_cost:  Math.round(totalCost),
        pnl:         Math.round(totalValue - totalCost),
        pnl_pct:     totalCost ? +(((totalValue - totalCost) / totalCost) * 100).toFixed(2) : 0,
        holdings:    holdings.slice(0, 10),
      };
    } else {
      window.FINOS_PORTFOLIO_ANALYTICS_STATUS = { status: 'error', userId: uid };
    }
  }

  /* ── Fetch Financial Health Score summary ─────────────────────────────── */
  async function _fetchHealthScore(uid, ctx) {
    // FinosAPI loads after this file on every page, so resolve it at call time. No backend (e.g. the hosted
    // site) → skip silently instead of firing a doomed request at localhost.
    const A = window.FinosAPI;
    if (!A || !A.available('alerts')) return;
    try {
      // ttl matches the health-score widget's own summary call, so one page = one network request
      const d = await A.request('alerts', `/health-score/${encodeURIComponent(uid)}/summary`, { ttl: 60000, timeout: 4000, retries: 0 });
      if (!d) return;
      if (!ctx.financial) ctx.financial = {};
      ctx.financial.health_score = {
        total:        d.total,
        tier:         d.tier,
        tier_emoji:   d.tier_emoji,
        headline:     d.headline,
        top_tips:     d.top_tips || [],
        worst_pillar: d.worst_pillar || null,
      };
    } catch (_) {}  // alert engine may not be running — non-fatal
  }

  /* ── Fetch top News Intel headlines ──────────────────────────────────── */
  async function _fetchNewsHeadlines(ctx) {
    try {
      // news-intel (port 5002) isn't a FinosAPI service; it only exists on a dev machine
      if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
      const r = await fetch('http://localhost:5002/api/intel', { signal: AbortSignal.timeout(2000) });
      if (!r.ok) return;
      const d = await r.json();
      const items = (d.items || []).filter(i => i.high_impact).slice(0, 5);
      if (items.length) {
        if (!ctx.market) ctx.market = {};
        ctx.market.news_headlines = items.map(i => ({
          title:  i.title,
          source: i.source,
          type:   i.type,
        }));
      }
    } catch {}
  }

  /* ── Publish context ─────────────────────────────────────────────────── */
  // Signature ignores the always-changing collection timestamp, so "nothing changed" is detectable.
  let _lastSig = '', _lastEventAt = 0;
  const HEARTBEAT_MS = 10 * 60_000;   // still notify now and then so time-of-day UI (greetings) refreshes
  function _signature(ctx) {
    try { return JSON.stringify(ctx, (k, v) => (k === '_collected_at' ? undefined : v)); } catch { return null; }
  }

  function publish(ctx) {
    window.FINOS_USER_CONTEXT = ctx;

    const sig = _signature(ctx);
    const now = Date.now();
    if (sig !== null && sig === _lastSig && now - _lastEventAt < HEARTBEAT_MS) return;   // unchanged: no storage write, no 46-listener re-render
    _lastSig = sig; _lastEventAt = now;

    /* sessionStorage: tab-scoped, cleared when browser tab closes.
       Never stored in localStorage to avoid cross-tab identity leaks.    */
    try { sessionStorage.setItem(SESSION_KEY, sig !== null ? JSON.stringify(ctx) : '{}'); } catch {}

    window.dispatchEvent(new CustomEvent('finos-context-ready', {
      bubbles: false,
      detail: {
        phase:   ctx._sync_phase,
        user_id: ctx._user_id,
        name:    ctx.identity?.name,
        module:  ctx._page_module,
      }
    }));

    console.debug('[FIN-OS Context]', ctx._sync_phase, 'phase ready —',
                  ctx.identity?.name || ctx.identity?.email ? 'signed in' : 'guest',   // never the name or e-mail
                  '— module:', ctx._page_module);
  }

  /* ── Run ─────────────────────────────────────────────────────────────── */

  // Phase 1 — instant, synchronous
  const partialCtx = collectSync();
  publish(partialCtx);

  // Phase 2 — async Supabase enrichment (runs in background, doesn't block page)
  let _enriching = false;
  function _runEnrichment(ctx) {
    if (_enriching) return;
    _enriching = true;
    enrichFromSupabase(ctx).then(fullCtx => {
      publish(fullCtx);
    }).finally(() => { _enriching = false; });
  }
  _runEnrichment(partialCtx);

  // Periodic refresh — re-reads page globals in case financial data changed
  setInterval(() => {
    if (document.hidden) return;   // nobody is looking — catch up on the next visible tick
    const fresh = collectSync();
    // Preserve full identity from the last enriched context
    if (window.FINOS_USER_CONTEXT?._user_id) {
      fresh._user_id    = window.FINOS_USER_CONTEXT._user_id;
      fresh.identity    = { ...window.FINOS_USER_CONTEXT.identity, ...fresh.identity };
      fresh.profile     = window.FINOS_USER_CONTEXT.profile;
      fresh._sync_phase = window.FINOS_USER_CONTEXT._sync_phase;
    }
    publish(fresh);
  }, REFRESH_MS);

  // Allow other scripts (e.g. portfolio analyser) to trigger an immediate re-collect
  window._finosRequestContext = function() {
    const fresh = collectSync();
    if (window.FINOS_USER_CONTEXT?._user_id) {
      fresh._user_id    = window.FINOS_USER_CONTEXT._user_id;
      fresh.identity    = { ...window.FINOS_USER_CONTEXT.identity, ...fresh.identity };
      fresh.profile     = window.FINOS_USER_CONTEXT.profile;
      fresh._sync_phase = window.FINOS_USER_CONTEXT._sync_phase;
    }
    publish(fresh);
  };

})();
