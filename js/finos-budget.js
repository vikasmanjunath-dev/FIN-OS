/**
 * FIN-OS budgets — per-category limits, month status with pace projection, overrun alerts.   (v1.0)
 *
 * `finos_transactions` is written by FOUR different features in four shapes:
 *   quick capture  {amount, category:'need_food', type:'need_food', label, date:'YYYY-MM-DD'}
 *   account aggr.  {id, type:'credit'|'debit', category:'Food & Dining', desc, date:ISO timestamp}
 *   voice journal  {id, type:'expense'|'income', category:'food', description, date}
 *   everything else {amount, type|category free text}
 * normalize() turns any of them into one shape so budgets (and anything after) can rely on it.
 *
 *   FinosBudget.normalize(raw)                 → {id,date,amount,kind:'expense'|'income'|'saving',category,label} | null
 *   FinosBudget.status(txns, limits, now)      → {month, day, daysInMonth, rows:[{category,spent,limit,pct,projected,projectedPct,state,left}], total}
 *   FinosBudget.suggest(txns, income, now)     → {category: limit}   (history-based, else income-based defaults)
 *   FinosBudget.alertEvents(now)               → reminder events (once per category per level per month)
 *   FinosBudget.getLimits() / setLimit(cat, n) / setLimits(obj)      (localStorage 'finos_budgets')
 *
 * Only `expense` kind counts toward budgets. Investing/saving (SIP, "saved ₹5000") and income never do — a SIP is not
 * overspending.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosBudget = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  const STORE_KEY = 'finos_budgets';
  const TXN_KEY = 'finos_transactions';

  const CATEGORIES = ['Food & Dining', 'Groceries', 'Transport', 'Shopping', 'Bills & Utilities', 'Housing', 'EMI & Loans', 'Subscriptions', 'Health', 'Entertainment', 'Education', 'Travel', 'Other'];

  /* Order matters: first match wins. Patterns cover quick-capture keys, AA labels, voice-journal keys and free text. */
  const CATEGORY_RULES = [
    ['Groceries',         /grocer|bigbasket|blinkit|zepto|vegetable|provision|\bmilk\b/i],
    ['Food & Dining',     /\bfood\b|dining|restaurant|zomato|swiggy|lunch|dinner|breakfast|cafe|pizza|biryani|snack/i],
    ['Subscriptions',     /subscri|netflix|prime|spotify|hotstar|youtube/i],
    ['EMI & Loans',       /\bemi\b|loan|credit.?card.?bill/i],
    ['Housing',           /\brent\b|housing|maintenance|\bpg\b|society/i],
    ['Bills & Utilities', /utilit|bill|electric|water|\bgas\b|broadband|internet|recharge|phone|mobile/i],
    ['Transport',         /transport|fuel|petrol|diesel|uber|\bola\b|\bcab\b|\bauto\b|metro|\bbus\b|\btrain\b|toll|parking/i],
    ['Health',            /health|medic|doctor|hospital|pharma|\bgym\b|clinic/i],
    ['Education',         /educat|school|tuition|course|college|fees/i],
    ['Travel',            /travel|flight|hotel|holiday|vacation|trip/i],
    ['Entertainment',     /entertain|movie|\bfun\b|game|concert|outing/i],
    ['Shopping',          /shop|amazon|flipkart|myntra|clothes|shirt|shoes|mall|bought/i],
  ];
  const SAVING = /invest|saving|\bsip\b|mutual|\bmf\b|amfi|\bppf\b|\bnps\b|\bfd\b|stock|equity|emergency|put aside/i;
  const INCOME = /salary|income|bonus|freelance|received|got paid|refund|interest credit|dividend/i;
  const TRANSFER = /^(?:transfer|transfers|internal transfer|own account transfer)$/i;

  // Imported money strings must be fully numeric. parseFloat silently accepts values
  // such as "1200oops" and "1,2,00", which can corrupt budgets without an error.
  const num = (v) => {
    if (typeof v !== 'string') { const n = Number(v); return Number.isFinite(n) ? n : NaN; }
    const text = v.replace(/[₹\s]/g, '');
    if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) return NaN;
    const n = Number(text.replace(/,/g, ''));
    return Number.isFinite(n) ? n : NaN;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const monthOf = (isoDay) => isoDay.slice(0, 7);

  function validCalendarDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const dim = [31, ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
    return month >= 1 && month <= 12 && day >= 1 && day <= dim;
  }

  function toDay(v) {
    if (!v) return null;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      const day = v.slice(0, 10);
      if (!validCalendarDay(day)) return null; // reject impossible date-only values and ISO timestamps
      if (v.length === 10) return v; // already a calendar day: don't reinterpret
    }
    const d = new Date(v);
    return isNaN(d) ? null : ymd(d);                                                      // timestamps → the user's LOCAL day
  }

  function canonicalCategory(text) {
    const t = String(text || '').replace(/[_\-]+/g, ' ');         // need_food → "need food" (underscore is a word character, so \b would miss it)
    for (const [name, rx] of CATEGORY_RULES) if (rx.test(t)) return name;
    return 'Other';
  }

  function normalize(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const amount = Math.abs(num(raw.amount));
    if (!(amount > 0)) return null;
    const date = toDay(raw.date || raw.timestamp || raw.ts);
    if (!date) return null;

    const catText = [raw.category, raw.type, raw.label, raw.description, raw.desc].filter((x) => typeof x === 'string').join(' ');
    const typeText = String(raw.type || '');
    const categoryText = String(raw.category || '').replace(/[_-]+/g, ' ').trim();
    const isTransfer = raw.isTransfer === true || /^transfer$/i.test(typeText) || TRANSFER.test(categoryText);
    let kind = isTransfer ? 'transfer' : 'expense';
    if (kind !== 'transfer' && (/^credit$/i.test(typeText) || /^income$/i.test(typeText) || /^salary$/i.test(String(raw.category || '')))) kind = 'income';
    if (/^save_|^invest/i.test(String(raw.category || '')) || SAVING.test(String(raw.category || '')) || /^save_/.test(typeText)) kind = 'saving';
    // voice journal tags "SIP / invested / saved" as type:'income' — that is money going OUT to savings, not income
    if (kind === 'income' && SAVING.test(String(raw.category || '')) ) kind = 'saving';
    if (kind === 'expense' && /^debit$/i.test(typeText) && /salary/i.test(catText)) kind = 'income';   // never happens in practice; keeps odd data honest
    if (kind === 'expense' && INCOME.test(String(raw.category || '')) && !/^debit$/i.test(typeText)) kind = 'income';

    const label = String(raw.label || raw.description || raw.desc || '').trim().slice(0, 60);
    return {
      id: String(raw.id !== undefined ? raw.id : `${date}|${amount}|${label}`),
      date, amount, kind,
      category: kind === 'expense' ? (CATEGORIES.includes(raw.category) ? raw.category : canonicalCategory(catText)) : (kind === 'saving' ? 'Savings & Investments' : kind === 'transfer' ? 'Transfers' : 'Income'),
      label,
    };
  }

  /* A split bill: parts apply only while they are valid and still add up to the amount; otherwise the bill counts whole. */
  function splitsOf(raw, t) {
    const list = raw && raw.splits;
    if (!t || t.kind !== 'expense' || !Array.isArray(list) || list.length < 2) return null;
    const parts = list.map((p) => ({ category: p && p.category, amount: num(p && p.amount) }));
    if (!parts.every((p) => CATEGORIES.includes(p.category) && p.amount > 0)) return null;
    return Math.abs(parts.reduce((sum, p) => sum + p.amount, 0) - t.amount) < 0.01 ? parts : null;
  }
  function normalizeAll(list) {
    return (Array.isArray(list) ? list : []).flatMap((raw) => {
      const t = normalize(raw);
      if (!t) return [];
      const parts = splitsOf(raw, t);
      return parts ? parts.map((p, i) => Object.assign({}, t, p, { id: `${t.id}#${i + 1}` })) : [t];
    });
  }

  /* ── month maths ─────────────────────────────────────────────────── */
  function monthSpend(txns, month) {
    const byCat = {}; let total = 0;
    txns.forEach((t) => {
      if (!t || t.kind !== 'expense' || !validCalendarDay(t.date) || monthOf(t.date) !== month || !Number.isFinite(t.amount) || !(t.amount > 0) || !CATEGORIES.includes(t.category)) return;
      byCat[t.category] = (byCat[t.category] || 0) + t.amount;
      total += t.amount;
    });
    return { byCat, total };
  }
  const daysIn = (y, m0) => new Date(y, m0 + 1, 0).getDate();

  /**
   * status(): for every category that has a limit OR spend this month.
   *  state: 'over'  spent ≥ limit
   *         'warn'  spent ≥ 80% of limit, or (after day 7) the current pace projects past 110% of the limit
   *         'ok'
   */
  function status(txns, limits, now) {
    const list = Array.isArray(txns) ? txns : [];
    const t = list.every((x) => x && x.kind) ? list : normalizeAll(list);          // accept raw or already-normalized
    const d = now || new Date();
    const month = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    const dim = daysIn(d.getFullYear(), d.getMonth());
    const day = d.getDate();
    const { byCat, total } = monthSpend(t, month);
    const lim = limits || {};
    const cats = Array.from(new Set([...Object.keys(lim), ...Object.keys(byCat)]));
    const rows = cats.map((category) => {
      const spent = Math.round(byCat[category] || 0);
      const rawLimit = lim[category];
      const limit = typeof rawLimit === 'number' && Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : 0;
      const projected = day >= 1 ? Math.round((spent / day) * dim) : spent;
      const pct = limit ? Math.round((spent / limit) * 100) : null;
      const projectedPct = limit ? Math.round((projected / limit) * 100) : null;
      let state = 'ok';
      if (limit) {
        if (spent >= limit) state = 'over';
        else if (pct >= 80 || (day >= 7 && projectedPct >= 110)) state = 'warn';
      }
      return { category, spent, limit, pct, projected, projectedPct, pace: day >= 7, state, perDay: limit ? Math.floor(Math.max(0, limit - spent) / (dim - day + 1)) : null, left: limit ? Math.max(0, limit - spent) : null };   // pace is only meaningful after a week of data
    }).sort((a, b) => (b.pct === null ? -1 : b.pct) - (a.pct === null ? -1 : a.pct) || b.spent - a.spent);
    const totalLimit = Object.values(lim).reduce((s, v) => s + (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0), 0);
    return { month, day, daysInMonth: dim, daysLeft: dim - day, rows, total: { spent: Math.round(total), limit: totalLimit, pct: totalLimit ? Math.round((total / totalLimit) * 100) : null } };
  }

  /* ── suggestions ─────────────────────────────────────────────────── */
  const DEFAULT_SHARES = { 'Housing': 0.25, 'Groceries': 0.10, 'Food & Dining': 0.06, 'Transport': 0.07, 'Bills & Utilities': 0.06, 'EMI & Loans': 0.12, 'Health': 0.04, 'Shopping': 0.05, 'Entertainment': 0.04, 'Subscriptions': 0.02 };
  const round500 = (n) => Math.max(500, Math.ceil(n / 500) * 500);

  function suggest(txns, income, now) {
    const t = normalizeAll(txns);
    const d = now || new Date();
    const months = [];                                         // up to 3 most recent COMPLETE months with any spend
    for (let i = 1; i <= 3; i++) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); months.push(`${m.getFullYear()}-${pad(m.getMonth() + 1)}`); }
    const spends = months.map((m) => monthSpend(t, m)).filter((s) => s.total > 0);
    if (spends.length) {
      const sums = {};
      spends.forEach((s) => Object.entries(s.byCat).forEach(([c, v]) => { sums[c] = (sums[c] || 0) + v; }));
      const out = {};
      Object.entries(sums).forEach(([c, v]) => { const avg = v / spends.length; if (avg >= 300) out[c] = round500(avg * 1.05); });   // 5% headroom over the average
      return out;
    }
    const inc = num(income);
    if (!(inc > 0)) return {};
    const out = {};
    Object.entries(DEFAULT_SHARES).forEach(([c, share]) => { out[c] = round500(inc * share); });
    return out;
  }

  /* ── irregular income: the average over the last n complete months. A month with entries but no income counts as
   *    zero (that is what irregular means); a month with nothing logged at all is left out. ─────────────────── */
  function incomeAverage(txns, n, now) {
    const t = normalizeAll(txns), d = now || new Date();
    const sums = [];
    for (let i = 1; i <= n; i++) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1), key = `${m.getFullYear()}-${pad(m.getMonth() + 1)}`;
      const inMonth = t.filter((x) => monthOf(x.date) === key);
      if (inMonth.length) sums.push(inMonth.reduce((s, x) => s + (x.kind === 'income' ? x.amount : 0), 0));
    }
    const total = sums.reduce((s, v) => s + v, 0);
    return total > 0 ? { average: Math.round(total / sums.length), months: sums.length } : null;
  }
  const sharesOf = (income) => Object.fromEntries(Object.entries(DEFAULT_SHARES).map(([c, share]) => [c, round500(income * share)]));

  /* ── storage ─────────────────────────────────────────────────────── */
  function read(k, fb) {
    try { if (root.FinosStore) return root.FinosStore.get(k, fb); const v = root.localStorage.getItem(k); return v === null ? fb : JSON.parse(v); } catch (_) { return fb; }
  }
  function write(k, v) {
    try { if (root.FinosStore) root.FinosStore.set(k, v); else root.localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* quota/private mode */ }
  }
  function getLimits() { const b = read(STORE_KEY, null); return (b && b.limits) || {}; }
  function setLimits(limits) {
    const clean = {};
    Object.entries(limits || {}).forEach(([c, v]) => { const n = num(v); if (n > 0) clean[c] = Math.round(n); });
    const rollover = {};                                        // opt-in survives a re-save; a removed limit drops it
    Object.entries(getRollover()).forEach(([c, m]) => { if (clean[c]) rollover[c] = m; });
    write(STORE_KEY, Object.assign({ limits: clean, updatedAt: new Date().toISOString() }, Object.keys(rollover).length ? { rollover } : {}));
    if (typeof window !== 'undefined' && window.FinosActions) window.FinosActions.record('budget');
    return clean;
  }
  function setLimit(cat, amount) { const l = Object.assign({}, getLimits()); const n = num(amount); if (n > 0) l[cat] = Math.round(n); else delete l[cat]; return setLimits(l); }
  function transactions() { return normalizeAll(read(TXN_KEY, [])); }

  /* ── undo: the last 10 ledger changes, kept as what each removed and added (finos_undo), so later entries are not lost ── */
  const UNDO_KEY = 'finos_undo';
  const tally = (list) => list.reduce((m, x) => { const k = JSON.stringify(x); return m.set(k, (m.get(k) || 0) + 1); }, new Map());
  const take = (have, x) => { const k = JSON.stringify(x), n = have.get(k); if (n) have.set(k, n - 1); return !!n; };
  function history() { const h = read(UNDO_KEY, []); return Array.isArray(h) ? h.filter((s) => s && Array.isArray(s.removed) && Array.isArray(s.added)) : []; }
  function remember(before, after, label) {
    const kept = tally(after), had = tally(before);
    const removed = before.map((raw, at) => ({ raw, at })).filter(({ raw }) => !take(kept, raw));
    const added = after.filter((raw) => !take(had, raw));
    if (!removed.length && !added.length) return;
    const log = history().concat({ label, removed, added }).slice(-10);
    while (log.length > 1 && JSON.stringify(log).length > 400000) log.shift();          // stay well inside the storage quota
    write(UNDO_KEY, log);
  }
  function commit(list, label) { remember(rawTransactions(), list, label); write(TXN_KEY, list); }
  function undo() {
    const log = history(), step = log.pop();
    if (!step) return null;
    const drop = tally(step.added);
    const list = rawTransactions().filter((raw) => !take(drop, raw));
    step.removed.slice().sort((a, b) => a.at - b.at).forEach(({ raw, at }) => list.splice(Math.min(at, list.length), 0, raw));
    write(TXN_KEY, list);
    write(UNDO_KEY, log);
    return step.label;
  }
  /* "spent 250 on lunch" → a proposal to confirm; nothing is saved here. Questions and summaries ("spent 9000 last month?") are not. */
  const GUESS = [['Food & Dining', /food|lunch|dinner|breakfast|coffee|chai|tea|swiggy|zomato|restaurant/i], ['Groceries', /grocer|vegetable|milk|bigbasket|blinkit/i], ['Transport', /uber|ola|auto|cab|metro|bus|petrol|diesel|fuel/i], ['Housing', /\brent\b|maintenance/i], ['EMI & Loans', /\bemi\b|loan/i], ['Bills & Utilities', /electric|bill|recharge|internet|wifi|water|gas/i], ['Entertainment', /movie|game|concert/i], ['Health', /doctor|medicine|pharmacy|hospital/i], ['Shopping', /amazon|flipkart|clothes|shoes|shopping/i]];
  function parseSpoken(text) {
    const m = /^\s*(?:add(?: an)? expense(?: of)?|i spent|spent|paid)\s+(?:rs\.?|inr|₹)?\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(?:rupees\s*)?(?:(?:on|for|at)\s+)?(.*?)\s*\.?\s*$/i.exec(String(text || ''));
    if (!m || /\?|\b(last|this|per|every|each|month|year|week|should|is|too)\b/i.test(m[2]) || m[2].length > 40) return null;
    const amount = Number(m[1].replace(/,/g, ''));
    if (!(amount > 0 && amount <= 1e8)) return null;
    const description = m[2].trim();
    return { amount, description, category: ruleFor(description) || (GUESS.find(([, re]) => re.test(description)) || ['Other'])[0] };
  }
  function addExpense({ amount, description, category }, now = new Date()) {
    const entry = { id: `arya-${now.getTime()}`, amount, description, category: CATEGORIES.includes(category) ? category : 'Other', type: 'expense', date: ymd(now) };
    if (!normalize(entry)) return false;
    commit(rawTransactions().concat(entry), 'add');
    return true;
  }

  function removeExpense(id) {
    const list = rawTransactions().slice();
    const i = list.findIndex((raw) => { const t = normalize(raw); return t && t.id === String(id); });
    if (i < 0) return false;
    list.splice(i, 1);
    commit(list, 'delete');
    return true;
  }

  /* ── split a bill across categories ───────────────────────────────── */
  function rawTransactions() { const list = read(TXN_KEY, []); return Array.isArray(list) ? list : []; }
  function records() {                                            // one entry per stored expense, with its parts if split
    return rawTransactions().map((raw) => { const t = normalize(raw); return t && t.kind === 'expense' ? Object.assign(t, { parts: splitsOf(raw, t) }) : null; }).filter(Boolean);
  }
  function setSplits(id, parts) {                                 // parts null or [] removes the split; false = refused
    const list = rawTransactions().slice();
    const i = list.findIndex((raw) => { const t = normalize(raw); return t && t.id === String(id); });
    if (i < 0) return false;
    const next = Object.assign({}, list[i]);
    if (parts && parts.length) {
      next.splits = parts.map((p) => ({ category: p.category, amount: num(p.amount) }));
      if (!splitsOf(next, normalize(next))) return false;
    } else delete next.splits;
    list[i] = next;
    commit(list, parts && parts.length ? 'split' : 'undo split');
    return true;
  }

  /* ── "always file this merchant here" rules (finos_rules) ──────────── */
  const RULES_KEY = 'finos_rules';
  const NOISE = /\b(upi|pos|imps|neft|rtgs|txn|ref|ach|ecom|payment|paid|to|from|via|on)\b/g;
  const words = (text) => String(text || '').toLowerCase().replace(/[^a-z\u0900-\u097f]+/g, ' ').replace(NOISE, ' ').replace(/\s+/g, ' ').trim();
  const merchantKey = (text) => { const k = words(text).split(' ').slice(0, 2).join(' '); return k.length >= 3 ? k : ''; };   // too short would match everything
  function getRules() { const r = read(RULES_KEY, []); return Array.isArray(r) ? r.filter((x) => x && typeof x.match === 'string' && x.match.length >= 3 && CATEGORIES.includes(x.category)) : []; }
  function addRule(text, category) {
    const match = merchantKey(text);
    if (!match || !CATEGORIES.includes(category)) return null;
    write(RULES_KEY, getRules().filter((r) => r.match !== match).concat({ match, category }).slice(-200));
    return match;
  }
  function removeRule(match) { write(RULES_KEY, getRules().filter((r) => r.match !== match)); }
  function ruleFor(text) {                                              // whole words only; the newest rule wins
    const hay = ` ${words(text)} `;
    const hit = getRules().reverse().find((r) => hay.includes(` ${r.match} `));
    return hit ? hit.category : null;
  }
  function setCategory(id, category) {
    if (!CATEGORIES.includes(category)) return false;
    const list = rawTransactions().slice();
    const i = list.findIndex((raw) => { const t = normalize(raw); return t && t.id === String(id); });
    if (i < 0) return false;
    list[i] = Object.assign({}, list[i], { category });
    delete list[i].splits;
    commit(list, 'category change');
    return true;
  }

  /* ── rollover: opt-in per category. The carry is worked out from history on every read and never stored,
   *    so it cannot be added twice. A month counts only if some expense was logged in it. ───────────── */
  const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  function getRollover() { const r = (read(STORE_KEY, null) || {}).rollover; return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; }
  function setRollover(cat, on, now) {
    const b = read(STORE_KEY, null) || { limits: {} };
    const rollover = Object.assign({}, getRollover());
    if (on) rollover[cat] = monthKey(now || new Date()); else delete rollover[cat];     // the opt-in month is the first that can carry
    write(STORE_KEY, Object.assign({}, b, { rollover, updatedAt: new Date().toISOString() }));
  }
  function effectiveLimits(txns, now) {
    const d = now || new Date();
    const limits = Object.assign({}, getLimits());
    const carry = {};
    Object.entries(getRollover()).forEach(([cat, since]) => {
      const base = limits[cat];
      if (!(typeof base === 'number' && base > 0) || !/^\d{4}-\d{2}$/.test(since)) return;
      let left = 0;
      for (let i = 12; i >= 1; i--) {                                                   // at most a year back
        const month = monthKey(new Date(d.getFullYear(), d.getMonth() - i, 1));
        if (month < since) continue;
        const s = monthSpend(txns, month);
        if (s.total > 0) left = Math.max(0, left + base - Math.round(s.byCat[cat] || 0));   // overspending eats the carry, never below zero
      }
      if (left) { carry[cat] = left; limits[cat] = base + left; }
    });
    return { limits, carry };
  }

  /* ── alerts (consumed by finos-reminders.js) ─────────────────────── */
  const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  function alertEvents(now) {
    const d = now || new Date();
    const txns = transactions();
    const { limits } = effectiveLimits(txns, d);
    if (!Object.keys(limits).length) return [];
    const st = status(txns, limits, d);
    const today = ymd(d);
    const out = [];
    st.rows.forEach((r) => {
      if (r.state === 'ok' || !r.limit) return;
      const level = r.state === 'over' ? (r.pct >= 120 ? 'over-120' : 'over') : (r.pct >= 90 ? 'warn-90' : 'warn');
      const head = r.state === 'over' ? `${r.category} budget exceeded` : (r.pct >= 80 ? `${r.category} budget ${r.pct}% used` : `${r.category} on pace to overshoot`);
      const sub = r.state === 'over'
        ? `${rupees(r.spent)} spent against a ${rupees(r.limit)} limit, with ${st.daysLeft} days left in the month.`
        : `${rupees(r.spent)} of ${rupees(r.limit)} used (${rupees(r.left)} left for ${st.daysLeft} days)${r.pace && r.projectedPct >= 100 ? `; at this pace you'll reach ${r.projectedPct}%` : ''}.`;
      out.push({ type: 'budget', date: today, title: head, sub, once: true, key: `budget|${st.month}|${r.category}|${level}` });
    });
    return out;
  }

  return { CATEGORIES, parseSpoken, addExpense, normalize, normalizeAll, status, suggest, monthSpend, getLimits, setLimits, setLimit, getRollover, setRollover, effectiveLimits, incomeAverage, sharesOf, records, setSplits, setCategory, history, remember, undo, removeExpense, merchantKey, getRules, addRule, removeRule, ruleFor, transactions, alertEvents, canonicalCategory };
});
