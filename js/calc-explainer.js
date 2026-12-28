/**
 * FIN-OS Calculator AI Explainer  v1
 * ─────────────────────────────────────────────────────────────────────────────
 * Auto-hooks into any FIN-OS calculator page after results render.
 * Shows an "Arya Explains" panel with:
 *   • Plain-language result interpretation in Hinglish
 *   • Inflation-adjusted real value
 *   • Step-up / what-if scenario suggestion
 *   • Personalised next action based on archetype
 *
 * Usage: Add <script src="../../js/calc-explainer.js"></script> to any
 * calculator HTML page. Works automatically.
 */

(function CalcExplainer() {
  'use strict';

  const OLLAMA_URL   = 'https://127.0.0.1:8767/api/generate';
  const OLLAMA_MODEL = 'qwen3:14b';
  const WS_URL       = 'wss://127.0.0.1:8765';

  /* ── User profile ─────────────────────────────────────────────────────────*/
  function _prof() {
    try {
      return {
        archetype:  localStorage.getItem('finos_financial_dna') || 'Investor',
        riskScore:  parseInt(localStorage.getItem('finos_risk_score') || '50'),
        income:     localStorage.getItem('finos_monthly_income') || 'unknown',
      };
    } catch { return { archetype: 'Investor' }; }
  }

  /* ── Detect calculator type from page URL ────────────────────────────────*/
  function _calcType() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('sip'))          return 'sip';
    if (p.includes('emi') || p.includes('loan')) return 'emi';
    if (p.includes('lump'))         return 'lumpsum';
    if (p.includes('tax'))          return 'tax';
    if (p.includes('fd') || p.includes('fixed')) return 'fd';
    if (p.includes('ppf'))          return 'ppf';
    if (p.includes('retirement'))   return 'retirement';
    if (p.includes('goal'))         return 'goal';
    if (p.includes('rd') || p.includes('recurring')) return 'rd';
    if (p.includes('net-worth') || p.includes('networth')) return 'networth';
    if (p.includes('inflation'))    return 'inflation';
    if (p.includes('step'))         return 'step_up_sip';
    if (p.includes('cagr'))         return 'cagr';
    if (p.includes('swp'))          return 'swp';
    if (p.includes('hra'))          return 'hra';
    if (p.includes('gratuity'))     return 'gratuity';
    if (p.includes('salary'))       return 'salary';
    if (p.includes('option'))       return 'options';
    if (p.includes('position') || p.includes('margin')) return 'trading';
    return 'generic';
  }

  /* ── Read result values from DOM ─────────────────────────────────────────*/
  function _readResults() {
    // Try common result element IDs used across FIN-OS calculators
    const ids = [
      'totalVal', 'maturityVal', 'result', 'resultAmt', 'total', 'corpusVal',
      'investedVal', 'returnsVal', 'emiVal', 'emiResult', 'monthlyEmi',
      'taxOld', 'taxNew', 'savings', 'netSalary', 'inHandSalary',
      'retirementCorpus', 'goalAmount', 'futureValue', 'ppfMaturity',
      'fdMaturity', 'rdMaturity', 'swpAmount', 'cgrResult', 'hraExemption',
    ];

    const results = {};
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.textContent.trim()) {
        results[id] = el.textContent.trim();
      }
    });

    // Also grab output of elements with class .result-value, .output-val
    document.querySelectorAll('.result-value, .output-val, .calc-result').forEach(el => {
      const label = el.closest('[data-label]')?.dataset.label
                 || el.previousElementSibling?.textContent?.trim()
                 || el.className;
      if (label && el.textContent.trim()) {
        results[label] = el.textContent.trim();
      }
    });

    return results;
  }

  /* ── Build prompt from calc type + results ───────────────────────────────*/
  function _buildPrompt(calcType, results, inputs, prof) {
    const resultsStr = Object.entries(results)
      .filter(([k, v]) => v && v !== '₹0' && v !== '0')
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const inputsStr = Object.entries(inputs)
      .filter(([k, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');

    const calcLabels = {
      sip: 'SIP (Systematic Investment Plan)',
      emi: 'Loan EMI',
      lumpsum: 'Lump Sum Investment',
      tax: 'Income Tax Calculator',
      fd: 'Fixed Deposit',
      ppf: 'PPF (Public Provident Fund)',
      retirement: 'Retirement Corpus',
      goal: 'Goal-Based SIP',
      rd: 'Recurring Deposit',
      inflation: 'Inflation Impact',
      step_up_sip: 'Step-Up SIP',
      generic: 'Financial Calculator',
    };

    return `
Calculator type: ${calcLabels[calcType] || calcType}
User inputs: ${inputsStr || 'not captured'}
Results shown to user:
${resultsStr || '(read from page context)'}

User archetype: ${prof.archetype}, Risk score: ${prof.riskScore}/100

Write a 3-sentence explanation for this calculator result (language and tone per the RESPONSE STYLE if one is given, otherwise Hinglish):
1. Sentence 1: What this number ACTUALLY means in real life (not just the number)
2. Sentence 2: One important insight they might miss (inflation-adjusted value, total interest paid, opportunity cost, etc.)
3. Sentence 3: One specific improvement or "pro tip" relevant to their ${prof.archetype} archetype

Format: Direct, no preamble, no "Sure!", use ₹ amounts. Lead with the insight, not the number.
`.trim();
  }

  /* ── Inject CSS once ─────────────────────────────────────────────────────*/
  function _css() {
    if (document.getElementById('calc-explainer-css')) return;
    const s = document.createElement('style');
    s.id = 'calc-explainer-css';
    s.textContent = `
      #arya-calc-panel {
        margin: 20px 0; border-radius: 16px; overflow: hidden;
        border: 1px solid rgba(0,255,136,.18);
        background: linear-gradient(135deg,rgba(0,255,136,.04),rgba(79,124,255,.03));
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }
      #arya-calc-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 14px 18px;
        border-bottom: 1px solid rgba(0,255,136,.1);
      }
      @media (min-width: 769px) {
        /* This panel spans the full page width, so whenever it happens to
           render at a scroll position matching the fixed bottom-right
           widget stack (main fab, ~140px wide), the right-aligned Refresh
           button lands almost entirely behind it (confirmed severe on
           calculators/investment & wealth/sip-optimizer.html, milder
           corner-graze on assetalloc.html). Extra header padding keeps the
           button clear of that zone on every calculator page, regardless
           of where the panel lands vertically. */
        #arya-calc-header { padding-right: 170px; }
      }
      #arya-calc-header-left {
        display: flex; align-items: center; gap: 10px;
      }
      #arya-calc-header-icon { font-size: 20px; }
      #arya-calc-header-title {
        font-size: 13px; font-weight: 700; color: #00ff88; letter-spacing: .3px;
      }
      #arya-calc-header-sub {
        font-size: 11px; color: rgba(255,255,255,0.58); margin-top: 1px;
      }
      #arya-calc-refresh-btn {
        padding: 5px 12px; border-radius: 8px; cursor: pointer;
        border: 1px solid rgba(0,255,136,.2); background: rgba(0,255,136,.06);
        color: #00ff88; font-size: 11px; font-weight: 700;
        font-family: -apple-system, sans-serif; transition: all .2s;
      }
      #arya-calc-refresh-btn:hover { background: rgba(0,255,136,.14); }
      #arya-calc-body {
        padding: 16px 18px; font-size: 14px; color: rgba(255,255,255,.85);
        line-height: 1.75; min-height: 60px;
      }
      #arya-calc-footer {
        padding: 10px 18px; border-top: 1px solid rgba(255,255,255,.04);
        display: flex; gap: 8px; flex-wrap: wrap;
      }
      .arya-calc-pill {
        padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 600;
        cursor: pointer; font-family: -apple-system, sans-serif; transition: all .2s;
      }
      .arya-calc-pill-blue {
        border: 1px solid rgba(79,124,255,.3); background: rgba(79,124,255,.07); color: #7ca4ff;
      }
      .arya-calc-pill-blue:hover { background: rgba(79,124,255,.15); }
      .arya-calc-pill-orange {
        border: 1px solid rgba(255,183,3,.3); background: rgba(255,183,3,.06); color: #ffb703;
      }
      .arya-calc-pill-orange:hover { background: rgba(255,183,3,.14); }
      .arya-calc-thinking {
        display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.58);
      }
      .arya-calc-dot {
        width: 6px; height: 6px; border-radius: 50%; background: #00ff88;
        animation: arya-bounce .8s infinite;
      }
      .arya-calc-dot:nth-child(2) { animation-delay: .15s; }
      .arya-calc-dot:nth-child(3) { animation-delay: .3s; }
      @keyframes arya-bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
      [data-theme="light"] #arya-calc-header-sub,
      [data-theme="light"] .arya-calc-thinking { color: rgba(0,0,0,0.62); }
      [data-theme="light"] #arya-calc-body { color: rgba(0,0,0,.78); }
    `;
    document.head.appendChild(s);
  }

  /* ── Render the panel ────────────────────────────────────────────────────*/
  function _createPanel() {
    let panel = document.getElementById('arya-calc-panel');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'arya-calc-panel';
    panel.innerHTML = `
      <div id="arya-calc-header">
        <div id="arya-calc-header-left">
          <div id="arya-calc-header-icon">🧠</div>
          <div>
            <div id="arya-calc-header-title">Arya Explains</div>
            <div id="arya-calc-header-sub">What this result really means for you</div>
          </div>
        </div>
        <button id="arya-calc-refresh-btn" onclick="window._aryaCalcExplain(true)">↺ Refresh</button>
      </div>
      <div id="arya-calc-body">
        <div class="arya-calc-thinking">
          <div class="arya-calc-dot"></div>
          <div class="arya-calc-dot"></div>
          <div class="arya-calc-dot"></div>
          <span>Arya result analyse kar rahi hai…</span>
        </div>
      </div>
      <div id="arya-calc-footer">
        <button class="arya-calc-pill arya-calc-pill-blue" onclick="window._aryaWhatIf()">📊 What-If Scenarios</button>
        <button class="arya-calc-pill arya-calc-pill-orange" onclick="window._aryaVoiceExplain()">🎙 Arya se poocho</button>
      </div>
    `;
    return panel;
  }

  /* ── Ollama stream helper ─────────────────────────────────────────────────*/
  // Language + persona chosen in Settings (finos-prefs.js); the prompt below asks for Hinglish by default.
  function _withUserStyle(system) {
    let style = '';
    try { style = (window.FINOS && window.FINOS.aiDirective && window.FINOS.aiDirective()) || ''; } catch (_) {}
    return style ? (system || '') + style : system;
  }

  // Ollama streams NDJSON; a network chunk can end mid-line, so keep the tail for the next chunk
  // (splitting each chunk on its own silently dropped tokens at chunk boundaries).
  async function _stream(prompt, system, onTok, signal) {
    const ctl = new AbortController();
    const tid = setTimeout(() => ctl.abort(), 60000);
    if (signal) signal.addEventListener('abort', () => ctl.abort(), { once: true });
    try {
      const resp = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctl.signal,
        body: JSON.stringify({
          model: OLLAMA_MODEL, prompt, system: _withUserStyle(system),
          stream: true, options: { temperature: 0.6, num_predict: 250, num_ctx: 4096 },
        }),
      });
      if (!resp.ok || !resp.body) return '';
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let full = '', buf = '';
      const eat = (line) => {
        if (!line.trim()) return;
        try {
          const d = JSON.parse(line);
          const tok = (d.response || '').replace(/<think>[\s\S]*?<\/think>/gi, '');
          if (tok) { full += tok; onTok && onTok(tok, full); }
        } catch {}
      };
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        lines.forEach(eat);
      }
      eat(buf + dec.decode());
      return full.trim();
    } catch { return ''; }
    finally { clearTimeout(tid); }
  }

  /* ── Read slider/input values from calculator ───────────────────────────*/
  function _readInputs() {
    const inputs = {};
    const sliders = document.querySelectorAll('input[type="range"], input[type="number"]');
    sliders.forEach(el => {
      if (el.id && el.value) {
        inputs[el.id] = el.value + (el.dataset.unit || '');
      }
    });
    return inputs;
  }

  /* ── Main explain function ───────────────────────────────────────────────*/
  // One explanation at a time, for one set of numbers:
  //  • `_schedule()` is the single debounced entry point (the calculate() hook, the result observer, change events
  //    and the first paint all used to start their own Ollama stream — up to 3 concurrent on page load)
  //  • unchanged inputs+results are not re-explained; recent explanations are cached per signature
  //  • a newer request cancels the one still streaming; a failed/offline Ollama is not hammered for 60s
  let _timer = null, _ctl = null, _lastSig = '', _offlineUntil = 0, _seq = 0;
  const _memo = new Map();             // signature → explanation text (bounded)
  const MEMO_MAX = 20;
  // Setup hints only help whoever runs the site on their own computer; everyone else gets plain words.
  const OWN_MACHINE = /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test((typeof location !== 'undefined' && location.hostname) || '');
  const OFFLINE_MSG = 'Arya is not available right now. The calculator works without it. To see a future amount in today\'s money at 6% inflation, divide it by 1.06 once for each year.'
    + (OWN_MACHINE ? ' (Start Ollama to get explanations.)' : '');

  function _schedule(delay) {
    clearTimeout(_timer);
    _timer = setTimeout(() => window._aryaCalcExplain(false), delay);
  }

  window._aryaCalcExplain = async function(force = false) {
    const bodyEl = document.getElementById('arya-calc-body');
    if (!bodyEl) return;
    if (document.hidden && !force) return;      // nobody is looking; the next visible change reschedules

    const calcType = _calcType();
    const results  = _readResults();
    const inputs   = _readInputs();
    const prof     = _prof();

    if (!Object.keys(results).length && !force) return; // no results yet

    const sig = calcType + '|' + JSON.stringify(inputs) + '|' + JSON.stringify(results) + '|' + (prof.archetype || '');
    if (!force) {
      if (sig === _lastSig) return;                                 // already explained / being explained
      if (_memo.has(sig)) { _lastSig = sig; bodyEl.textContent = _memo.get(sig); return; }
      if (Date.now() < _offlineUntil) { bodyEl.textContent = OFFLINE_MSG; return; }
    }
    _lastSig = sig;

    if (_ctl) _ctl.abort();                     // cancel the stream for the previous numbers
    const ctl = _ctl = new AbortController();
    const mySeq = ++_seq;

    bodyEl.innerHTML = `<div class="arya-calc-thinking"><div class="arya-calc-dot"></div><div class="arya-calc-dot"></div><div class="arya-calc-dot"></div><span>Arya result analyse kar rahi hai…</span></div>`;

    const prompt  = _buildPrompt(calcType, results, inputs, prof);
    const system  = `You are Arya, FIN-OS's AI financial explainer for Indian retail investors.
Explain calculator results in plain language (Hinglish unless the RESPONSE STYLE says otherwise) — like a smart IIM-educated dost.
Be direct, use ₹ amounts, Indian context. 3 sentences max. No markdown. No preamble.
Always give one pro tip specific to the user's archetype.`;

    let started = false;
    const result = await _stream(prompt, system, (tok, full) => {
      if (mySeq !== _seq) return;               // a newer request owns the panel now
      bodyEl.textContent = full;
      started = true;
    }, ctl.signal);

    if (mySeq !== _seq) return;                 // superseded: don't touch the panel or the breaker
    if (!started) {
      bodyEl.textContent = OFFLINE_MSG;
      _offlineUntil = Date.now() + 60000;
      _lastSig = '';                            // allow a retry once the breaker expires
    } else if (result) {
      if (_memo.size >= MEMO_MAX) _memo.delete(_memo.keys().next().value);
      _memo.set(sig, result);
    }
  };

  /* ── What-if scenario popup ──────────────────────────────────────────────*/
  window._aryaWhatIf = async function() {
    const bodyEl = document.getElementById('arya-calc-body');
    if (!bodyEl) return;

    const calcType = _calcType();
    const results  = _readResults();
    const inputs   = _readInputs();
    const prof     = _prof();

    bodyEl.innerHTML = `<div class="arya-calc-thinking"><div class="arya-calc-dot"></div><div class="arya-calc-dot"></div><div class="arya-calc-dot"></div><span>What-if scenarios bana raha hai…</span></div>`;

    const prompt = `
Calculator: ${calcType}
Current inputs: ${JSON.stringify(inputs)}
Current result: ${JSON.stringify(results)}
User archetype: ${prof.archetype}

Generate 2 "What-if" scenarios for this calculator result:
1. An OPTIMISTIC improvement (e.g. step-up, longer horizon, higher rate) with specific ₹ difference
2. A RISK scenario (what if rate drops, or you stop early) with specific ₹ impact

Format: 2 bullet points, each 1 sentence. Use exact ₹ numbers from calculations.
`.trim();

    await _stream(prompt, 'Arya FIN-OS AI. Generate 2 what-if scenarios. Specific ₹ numbers. No preamble.', (tok, full) => {
      bodyEl.textContent = full;
    });
  };

  /* ── Voice explain via Arya WS ───────────────────────────────────────────*/
  window._aryaVoiceExplain = function() {
    const results = _readResults();
    const text    = Object.entries(results).map(([k, v]) => `${k}: ${v}`).join(', ');

    try {
      const ws = new WebSocket(WS_URL);
      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: 'text_input',
          text: `[CALC EXPLANATION REQUEST]: ${_calcType()} calculator result — ${text}. Explain this to me in plain Hinglish — what it means in real life, one thing I'm missing, and one improvement tip.`,
        }));
        setTimeout(() => { try { ws.close(); } catch {} }, 20000);
      };
      ws.onerror = () => alert(OWN_MACHINE ? 'Voice agent offline. Start Ollama and voiceagent/agent.py.' : 'Voice is not available right now.');
    } catch { alert('WebSocket not available.'); }
  };

  /* ── Find best injection point ───────────────────────────────────────────*/
  function _findInjectionPoint() {
    // Priority: after results display, before buttons, inside result-section
    const candidates = [
      document.getElementById('resultSection'),
      document.getElementById('results'),
      document.getElementById('result-card'),
      document.querySelector('.result-card'),
      document.querySelector('.result-section'),
      document.querySelector('.output-section'),
      document.querySelector('.calc-result'),
      // Fallback: after the last output element. `.closest()` alone can stop
      // at a narrow stat box (e.g. one cell of a 2-up results grid) instead
      // of the actual results section, cramming this panel into ~150px
      // (confirmed on calculators/investment & wealth/assetalloc.html) —
      // walk up until the container is wide enough to hold the panel.
      (() => {
        const el = document.getElementById('totalVal') || document.getElementById('result') || document.getElementById('emiVal');
        let node = el?.closest('div, section, .card') || null;
        // stop below <body>: on a phone every box is narrower than 400px, and nothing can be added beside <html>
        while (node && node.offsetWidth < 400 && node.parentElement && node.parentElement !== document.body) {
          node = node.parentElement.closest('div, section, .card') || node.parentElement;
        }
        return node;
      })(),
    ];

    for (const c of candidates) {
      if (c && document.contains(c)) return { el: c, mode: 'after' };
    }
    return null;
  }

  /* ── Hook into calculate() to trigger explain after each calculation ─────*/
  function _hookCalculate() {
    const origCalc = window.calculate;
    if (typeof origCalc !== 'function') return false;

    window.calculate = function(...args) {
      const ret = origCalc.apply(this, args);
      _schedule(1200);   // debounced: wait for the user to stop sliding
      return ret;
    };
    return true;
  }

  /* ── Boot ────────────────────────────────────────────────────────────────*/
  function _boot() {
    _css();

    // Don't run on non-calculator pages
    const isCalcPage = window.location.pathname.toLowerCase().includes('calculators') ||
                       window.location.pathname.toLowerCase().includes('calc') ||
                       document.title.toLowerCase().includes('calculator') ||
                       !!document.querySelector('input[type="range"]');
    if (!isCalcPage) return;

    const panel = _createPanel();
    let injected = false;

    // Try to find injection point
    const target = _findInjectionPoint();
    if (target) {
      // A target that is a direct child of <body>/.app (a flex row) would make the panel a sibling
      // flex column — a full-height strip at the top-right, over the fixed search/bell/theme controls
      // (seen on bond.html). Put it inside the target instead, at the bottom of the content.
      const par = target.el.parentElement;
      if (par === document.body || (par && par.classList.contains('app'))) target.el.appendChild(panel);
      else target.el.insertAdjacentElement('afterend', panel);
      injected = true;
    }

    // Fallback: append to main content area
    if (!injected) {
      // Ordered lookup: one comma-separated querySelector returns the first match in DOCUMENT order, and
      // <body> precedes <main>, so it always won — which made the panel a flex-row sibling of the page.
      const main = ['.calc-body', '.calculator-body', 'main', '.content-wrapper', '.container', 'body']
        .map(sel => document.querySelector(sel)).find(Boolean);
      if (main) { main.appendChild(panel); injected = true; }
    }

    // Hook calculate() to auto-explain
    const hooked = _hookCalculate();

    // Also handle event-driven calculators (listen for result changes)
    const resultEls = ['totalVal','emiVal','result','maturityVal','corpusVal','fdMaturity']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if (resultEls.length) {
      const obs = new MutationObserver(() => _schedule(1200));
      resultEls.forEach(el => obs.observe(el, { childList: true, characterData: true, subtree: true }));
    }

    // Also hook on input events as a catch-all
    document.querySelectorAll('input[type="range"], input[type="number"]').forEach(el => {
      el.addEventListener('change', () => _schedule(1200));
    });

    // Run once for any pre-rendered result
    _schedule(1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _boot);
  } else {
    setTimeout(_boot, 200);
  }

})();

// Calculator history (IDEA-008) loads after the page, only on calculator pages.
if (typeof window !== 'undefined' && window.document && /\/calculators\//.test(window.location.pathname)) {
  const historyScript = window.document.createElement('script');
  historyScript.src = '../../js/finos-calc-history.js';
  // With nothing saved there is nothing to show yet, so wait for the first touch or key press (before any typing).
  const saved = () => { try { return ['finos_calc_history', 'finos_monthly_income', 'finos_monthly_expense', 'finos_age'].some((k) => window.localStorage.getItem(k)); } catch (_) { return false; } };
  const addHistory = () => { if (!historyScript.parentNode) window.document.body.appendChild(historyScript); };
  const plan = () => {
    if (saved()) addHistory();
    else ['pointerdown', 'keydown', 'focusin'].forEach((type) => window.document.addEventListener(type, addHistory, { once: true, capture: true }));
  };
  if (window.document.readyState === 'complete') plan(); else window.addEventListener('load', plan);
}

/* The extras (link, saved sets, print, CSV, words, SIP range) load on first touch, or at once for a shared link. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.currentScript || !/\/calculators\//.test(location.pathname)) return;
  const src = document.currentScript.src.replace('calc-explainer.js', 'calc-extras.js');
  const events = ['pointerdown', 'keydown', 'focusin', 'touchstart', 'wheel', 'scroll'];
  let done = false;
  const load = () => {
    if (done) return;
    done = true;
    events.forEach((e) => window.removeEventListener(e, load, true));
    document.head.appendChild(Object.assign(document.createElement('script'), { src }));
  };
  if (location.hash.length > 1) load(); else events.forEach((e) => window.addEventListener(e, load, { capture: true, passive: true }));
})();

