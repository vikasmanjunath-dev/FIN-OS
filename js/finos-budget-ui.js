/**
 * Budget card — "This month's budgets" (renders into #finos-budget-card).   (v1.0)
 * Needs finos-budget.js. Per-category limits, progress with pace projection, and a one-click "suggest from my spending".
 * State is always shown as text as well as colour (OK / Watch / Over) so it reads without colour vision.
 */
(function () {
  'use strict';
  const B = window.FinosBudget;
  const host = document.getElementById('finos-budget-card');
  const stripHost = document.getElementById('finos-budget-strip');
  if (!B || (!host && !stripHost)) return;

  const inr = (n) => (window.FinosFmt ? window.FinosFmt.inr(n) : '₹' + Math.round(n).toLocaleString('en-IN'));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLORS = { ok: '#22D3A6', warn: '#FFB347', over: '#EF4444' };
  const WORDS = { ok: 'On track', warn: 'Watch', over: 'Over' };

  /* This month's expenses, each with "split" (one bill, several categories). */
  let splitting = null;                                                   // id of the expense whose split form is open
  let listOpen = false;
  const field = 'padding:6px 8px;border-radius:8px;border:1px solid var(--border-soft,rgba(255,255,255,.18));background:transparent;color:inherit;font-size:13px;min-height:44px;height:auto;';
  const button = 'class="btn-outline" style="min-height:44px;padding:8px 14px;border-radius:10px;cursor:pointer;"';
  const partRow = (amount, category) => `<div class="bud-part" style="display:flex;gap:8px;margin-top:8px;">
      <select aria-label="Category of this part" style="${field}flex:1;min-width:0;width:auto;">${B.CATEGORIES.map((c) => `<option${c === category ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <input type="number" min="0" step="0.01" inputmode="decimal" value="${amount}" placeholder="₹" aria-label="Amount of this part" style="${field}width:110px;"></div>`;
  function expenseList(month) {
    const list = B.records().filter((t) => t.date.slice(0, 7) === month).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
    if (!list.length) return '';
    return `<details id="bud-exp"${listOpen ? ' open' : ''} style="margin-top:14px;"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:13px;font-weight:700;">Expenses this month · split a bill</summary>
      ${list.map((t) => `<div style="border-top:1px solid var(--border-soft,rgba(255,255,255,.08));padding:8px 0;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">
          <span style="font-size:13px;flex:1 1 180px;min-width:0;overflow-wrap:anywhere;">${esc(t.label || t.category)} · ${inr(t.amount)}
            <small style="display:block;color:var(--text-secondary,#A1A8B8);">${esc(t.date)} · ${t.parts ? t.parts.map((p) => `${esc(p.category)} ${inr(p.amount)}`).join(' + ') : esc(t.category)}</small></span>
          <span style="display:flex;gap:6px;flex:none;"><button type="button" ${button} data-split="${esc(t.id)}" data-done="${t.parts ? 1 : ''}">${t.parts ? 'Unsplit' : 'Split'}</button>
            <button type="button" ${button} data-del="${esc(t.id)}" aria-label="Delete ${esc(t.label || t.category)}, ${inr(t.amount)}">Delete</button></span>
        </div>
        ${t.parts ? '' : `<select data-recat="${esc(t.id)}" data-label="${esc(t.label)}" aria-label="Category of ${esc(t.label || t.category)}, ${inr(t.amount)}" style="${field}width:100%;margin-top:6px;">${B.CATEGORIES.map((c) => `<option${c === t.category ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>`}
        ${splitting === t.id ? `<div class="bud-split" data-total="${t.amount}" data-id="${esc(t.id)}">${partRow('', t.category)}${partRow('', 'Other')}
          <p class="bud-rest" role="status" style="font-size:12px;margin:8px 0;color:var(--text-secondary,#A1A8B8);">${inr(t.amount)} left to assign</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" ${button} data-more>+ Add part</button><button type="button" ${button} data-save disabled>Save split</button><button type="button" ${button} data-cancel>Cancel</button></div></div>` : ''}
      </div>`).join('')}
      ${B.getRules().map((r) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid var(--border-soft,rgba(255,255,255,.08));padding:6px 0;font-size:12px;">
        <span>Rule: “${esc(r.match)}” is always ${esc(r.category)}</span><button type="button" ${button} data-unrule="${esc(r.match)}">Delete rule</button></div>`).join('')}</details>`;
  }
  function wireSplits() {
    const box = host.querySelector('#bud-exp');
    if (!box) return;
    box.addEventListener('toggle', () => { listOpen = box.open; });
    box.querySelectorAll('[data-split]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.done) { B.setSplits(b.dataset.split, null); splitting = null; } else splitting = b.dataset.split;
      render();
      const first = host.querySelector('.bud-split input'); if (first) first.focus();
    }));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      if (!B.removeExpense(b.dataset.del)) return;
      splitting = null; render();
      host.querySelector('#bud-msg').textContent = 'Deleted. Use Undo to bring it back.';
    }));
    box.querySelectorAll('[data-unrule]').forEach((b) => b.addEventListener('click', () => { B.removeRule(b.dataset.unrule); render(); }));
    box.querySelectorAll('[data-recat]').forEach((sel) => sel.addEventListener('change', () => {
      const id = sel.dataset.recat, category = sel.value, merchant = B.merchantKey(sel.dataset.label);
      if (!B.setCategory(id, category)) return;
      render();
      const msg = host.querySelector('#bud-msg');
      msg.textContent = `Moved to ${category}. `;
      if (!merchant) return;
      msg.insertAdjacentHTML('beforeend', `<button type="button" ${button} id="bud-rule">Always file “${esc(merchant)}” here</button>`);
      msg.querySelector('#bud-rule').addEventListener('click', () => { B.addRule(merchant, category); render(); host.querySelector('#bud-msg').textContent = `New imports with “${merchant}” go to ${category}.`; });
      msg.scrollIntoView({ block: 'nearest' });
    }));
    const form = box.querySelector('.bud-split');
    if (!form) return;
    const read = () => [...form.querySelectorAll('.bud-part')].map((r) => ({ category: r.querySelector('select').value, amount: parseFloat(r.querySelector('input').value) || 0 })).filter((p) => p.amount > 0);
    const check = () => {
      const rest = Math.round((Number(form.dataset.total) - read().reduce((s, p) => s + p.amount, 0)) * 100) / 100;
      form.querySelector('.bud-rest').textContent = rest > 0 ? `${inr(rest)} left to assign` : rest < 0 ? `${inr(-rest)} more than the bill` : read().length > 1 ? 'Adds up to the bill' : 'Use at least two parts';
      form.querySelector('[data-save]').disabled = rest !== 0 || read().length < 2;
    };
    form.addEventListener('input', check);
    form.querySelector('[data-more]').addEventListener('click', () => { form.querySelector('.bud-rest').insertAdjacentHTML('beforebegin', partRow('', 'Other')); });
    form.querySelector('[data-cancel]').addEventListener('click', () => { splitting = null; render(); });
    form.querySelector('[data-save]').addEventListener('click', () => {
      const ok = B.setSplits(form.dataset.id, read());
      if (ok) { splitting = null; render(); } else form.querySelector('.bud-rest').textContent = 'Could not save this split.';
    });
  }

  /* Irregular income: what limits would look like on a 3 or 6 month average. A preview only; nothing is saved. */
  let smooth = 0;                                                          // 0 = closed, else months
  function smoothing(txns) {
    const avg = smooth ? B.incomeAverage(txns, smooth, new Date()) : null;
    return `<div style="margin-top:12px;font-size:12.5px;">
      <label style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0;">Uneven income? Preview limits from
        <select id="bud-smooth" style="${field}width:auto;">${[[0, 'choose an average'], [3, 'the last 3 months'], [6, 'the last 6 months']].map(([v, t]) => `<option value="${v}"${v === smooth ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      ${!smooth ? '' : !avg ? '<p role="status" style="margin:8px 0 0;">No income logged in those months yet.</p>'
    : `<p role="status" style="margin:8px 0;">Average income ${inr(avg.average)} a month, from ${avg.months} month${avg.months === 1 ? '' : 's'}. A starting split (preview, not saved):</p>
        <ul style="margin:0;padding:0;list-style:none;columns:2 160px;">${Object.entries(B.sharesOf(avg.average)).map(([c, v]) => `<li style="padding:2px 0;break-inside:avoid;">${esc(c)}: <b>${inr(v)}</b></li>`).join('')}</ul>`}</div>`;
  }

  function render() {
    const limits = B.getLimits();
    const txns = B.transactions();
    const eff = B.effectiveLimits(txns, new Date());
    const rolling = B.getRollover();
    const st = B.status(txns, eff.limits, new Date());
    const hasAny = Object.keys(limits).length > 0;
    const unused = B.CATEGORIES.filter((c) => !(c in limits));
    const rows = st.rows.map((r) => {
      const pct = r.limit ? Math.min(100, r.pct) : 0;
      const col = COLORS[r.state];
      const note = !r.limit ? 'No limit set'
        : r.state === 'over' ? `${inr(r.spent - r.limit)} over`
        : `${inr(r.left)} left · ${inr(r.perDay)}/day is safe${r.pace ? ' · pace → ' + r.projectedPct + '%' : ''}`;
      return `<div class="bud-row" style="padding:12px 0;border-top:1px solid var(--border-soft,rgba(255,255,255,.08));">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;">
          <strong style="font-size:14px;">${esc(r.category)}</strong>
          <span style="font-size:12px;color:var(--text-secondary,#A1A8B8);">${inr(r.spent)} of
            <input type="number" min="0" step="500" value="${limits[r.category] || ''}" placeholder="set limit" data-cat="${esc(r.category)}" aria-label="Monthly limit for ${esc(r.category)}"
              style="width:92px;padding:4px 8px;border-radius:8px;border:1px solid var(--border-soft,rgba(255,255,255,.18));background:transparent;color:inherit;font-size:12px;">${eff.carry[r.category] ? ` + ${inr(eff.carry[r.category])} carried over` : ''}</span>
        </div>
        <div role="progressbar" aria-label="${esc(r.category)} budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"
          style="height:8px;border-radius:5px;background:var(--border-soft,rgba(255,255,255,.09));margin:8px 0 5px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:5px;transition:width .4s;"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary,#A1A8B8);">
          <span>${note}</span>
          <span style="font-weight:700;color:${r.limit ? col : 'inherit'};">${r.limit ? WORDS[r.state] + ' · ' + r.pct + '%' : ''}</span>
        </div>${r.limit ? `<label style="display:flex;align-items:center;gap:8px;min-height:44px;margin:0;font-size:12px;color:var(--text-secondary,#A1A8B8);cursor:pointer;">
          <input type="checkbox" data-roll="${esc(r.category)}" ${rolling[r.category] ? 'checked' : ''} style="width:18px;height:18px;min-height:0;flex:none;margin:0;">
          Carry unused money to next month</label>` : ''}</div>`;
    }).join('');

    host.innerHTML = `
      <section aria-labelledby="bud-title" style="background:var(--bg-surface,rgba(255,255,255,.04));border:1px solid var(--border-soft,rgba(255,255,255,.1));border-radius:20px;padding:20px;margin-bottom:22px;">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start;">
          <div>
            <h2 id="bud-title" style="margin:0;font-size:18px;">📊 This month's budgets</h2>
            <p style="margin:4px 0 0;font-size:12.5px;color:var(--text-secondary,#A1A8B8);">Day ${st.day} of ${st.daysInMonth} · ${inr(st.total.spent)} spent${st.total.limit ? ' of ' + inr(st.total.limit) + ' budgeted (' + st.total.pct + '%)' : ''}. Investing and income are not counted as spending.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${B.history().length ? `<button type="button" ${button} id="bud-undo">Undo ${esc(B.history().slice(-1)[0].label)}</button>` : ''}
            <button type="button" id="bud-suggest" class="btn-outline" style="padding:8px 14px;border-radius:10px;cursor:pointer;min-height:44px;max-width:100%;white-space:normal;">${hasAny ? 'Re-suggest from spending' : 'Suggest budgets from my spending'}</button>
            ${unused.length ? `<select id="bud-add" aria-label="Add a category budget" style="padding:8px 10px;border-radius:10px;font-size:13px;width:auto;max-width:190px;height:auto;min-height:0;"><option value="">+ Add category</option>${unused.map((c) => `<option>${esc(c)}</option>`).join('')}</select>` : ''}
          </div>
        </div>
        <div id="bud-msg" role="status" style="min-height:18px;font-size:12.5px;color:var(--text-secondary,#A1A8B8);margin-top:8px;"></div>
        ${rows || `<p style="font-size:13px;color:var(--text-secondary,#A1A8B8);line-height:1.6;margin:14px 0 0;">No budgets yet. Log a few expenses (quick capture, voice journal or a connected bank) and tap <b>Suggest budgets</b> — or add a category and type a limit. You'll get an alert when a category reaches 80%, is on pace to overshoot, or goes over.</p>`}
      </section>`;

    host.querySelector('section').insertAdjacentHTML('beforeend', smoothing(txns) + expenseList(st.month));
    host.querySelector('#bud-smooth').addEventListener('change', (e) => { smooth = Number(e.target.value); render(); host.querySelector('#bud-smooth').focus(); });
    wireSplits();
    host.querySelectorAll('input[data-cat]').forEach((inp) => inp.addEventListener('change', () => { B.setLimit(inp.dataset.cat, inp.value); render(); }));
    host.querySelectorAll('input[data-roll]').forEach((box) => box.addEventListener('change', () => {
      const cat = box.dataset.roll, on = box.checked;
      B.setRollover(cat, on);
      render();
      host.querySelector('#bud-msg').textContent = on ? `${cat}: what you leave unspent this month is added to next month.` : `${cat}: carry-over is off.`;
      const again = [...host.querySelectorAll('input[data-roll]')].find((x) => x.dataset.roll === cat);
      if (again) again.focus();
    }));
    const undo = host.querySelector('#bud-undo');
    if (undo) undo.addEventListener('click', () => {
      const label = B.undo();
      splitting = null; render();
      if (label) host.querySelector('#bud-msg').textContent = `Undone: ${label}.`;
    });
    const add = host.querySelector('#bud-add');
    if (add) add.addEventListener('change', () => { if (add.value) { B.setLimit(add.value, 5000); render(); const i = host.querySelector(`input[data-cat="${add.value}"]`); if (i) i.focus(); } });
    host.querySelector('#bud-suggest').addEventListener('click', () => {
      const income = parseFloat(localStorage.getItem('finos_monthly_income') || '0');
      const s = B.suggest(B.transactions(), income, new Date());
      const msg = host.querySelector('#bud-msg');
      if (!Object.keys(s).length) { msg.textContent = 'Not enough history yet — add your monthly income above, or log some expenses first.'; return; }
      if (hasAny && !window.confirm('Replace your current limits with the suggestions?')) return;
      B.setLimits(s);
      render();
      host.querySelector('#bud-msg').textContent = 'Suggested from your last few months (average + 5% headroom). Adjust any limit.';
    });
  }
  /* Compact one-line summary for the dashboard (#finos-budget-strip). Hidden unless there is something useful to say. */
  function renderStrip() {
    const txns = B.transactions();
    const { limits } = B.effectiveLimits(txns, new Date());
    const st = B.status(txns, limits, new Date());
    const expenses = txns.filter((t) => t.kind === 'expense').length;
    if (!Object.keys(limits).length) {
      stripHost.innerHTML = expenses >= 3
        ? `<a href="budget-forecast.html" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:12px;padding:12px 16px;border-radius:14px;border:1px dashed var(--border-soft,rgba(255,255,255,.18));text-decoration:none;color:var(--text-secondary,#A1A8B8);font-size:13px;"><span>🧾 You've logged ${expenses} expenses — set category budgets to get overspend alerts.</span><b style="white-space:nowrap;">Set budgets →</b></a>`
        : '';
      return;
    }
    const over = st.rows.filter((r) => r.state === 'over').length, watch = st.rows.filter((r) => r.state === 'warn').length;
    const pct = st.total.pct === null ? 0 : st.total.pct;
    const col = over ? COLORS.over : (watch ? COLORS.warn : COLORS.ok);
    const flags = [over ? `${over} over` : '', watch ? `${watch} to watch` : ''].filter(Boolean).join(' · ') || 'all on track';
    stripHost.innerHTML = `<a href="budget-forecast.html" aria-label="Budget this month: ${pct}% used, ${flags}. Open budgets"
      style="display:block;margin-top:12px;padding:12px 16px;border-radius:14px;border:1px solid var(--border-soft,rgba(255,255,255,.1));background:var(--bg-surface,rgba(255,255,255,.04));text-decoration:none;color:inherit;">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:13px;">
        <span><b>🧾 Budget this month</b> · day ${st.day}/${st.daysInMonth} · ${inr(st.total.spent)} of ${inr(st.total.limit)}</span>
        <span style="font-weight:700;color:${col};">${pct}% used · ${flags}</span></div>
      <div role="progressbar" aria-hidden="true" style="height:6px;border-radius:4px;background:var(--border-soft,rgba(255,255,255,.09));margin-top:8px;overflow:hidden;"><div style="height:100%;width:${Math.min(100, pct)}%;background:${col};"></div></div></a>`;
  }

  if (host) render();
  if (stripHost) renderStrip();
  window.addEventListener('storage', (e) => { if (e.key === 'finos_transactions' || e.key === 'finos_budgets') { if (host) render(); if (stripHost) renderStrip(); } });
})();
