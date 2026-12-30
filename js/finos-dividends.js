/*
 * Dividend log: what was paid, TDS taken, totals by financial year and yield on cost. Kept on this device (finos_dividends).
 * Mounts on #dividend-log. Nothing is fetched: every figure is one the person typed.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosDividends = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const KEY = 'finos_dividends';
  const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);
  const clean = (list) => (Array.isArray(list) ? list : []).map((r) => {
    const amount = Number(r && r.amount), tds = Number(r && r.tds) || 0, cost = Number(r && r.cost) || 0;
    const name = String((r && r.name) || '').trim().slice(0, 60);
    if (!name || !day(r.date) || !(amount > 0) || !Number.isFinite(amount) || tds < 0 || tds > amount) return null;
    return { id: String(r.id || `${r.date}-${name}-${amount}`), name, date: r.date, amount, tds, cost: cost > 0 && Number.isFinite(cost) ? cost : 0 };
  }).filter(Boolean);

  const fyOf = (iso) => { const y = +iso.slice(0, 4), start = +iso.slice(5, 7) >= 4 ? y : y - 1; return `${start}-${String((start + 1) % 100).padStart(2, '0')}`; };

  function summary(list, today) {
    const rows = clean(list), years = {}, names = new Map();
    const from = `${+today.slice(0, 4) - 1}${today.slice(4)}`;                 // the last 12 months
    rows.forEach((r) => {
      const y = years[fyOf(r.date)] || (years[fyOf(r.date)] = { fy: fyOf(r.date), gross: 0, tds: 0 });
      y.gross += r.amount; y.tds += r.tds;
      const n = names.get(r.name.toLowerCase()) || { name: r.name, year: 0, cost: 0, costDate: '' };
      if (r.date > from && r.date <= today) n.year += r.amount;
      if (r.cost && r.date >= n.costDate) { n.cost = r.cost; n.costDate = r.date; }          // the latest cost typed
      names.set(r.name.toLowerCase(), n);
    });
    return {
      years: Object.values(years).sort((a, b) => b.fy.localeCompare(a.fy)).map((y) => ({ ...y, net: y.gross - y.tds })),
      yields: [...names.values()].filter((n) => n.cost > 0 && n.year > 0).map((n) => ({ name: n.name, pct: Math.round((n.year / n.cost) * 1000) / 10 })),
    };
  }

  /* ── page ── */
  const doc = root.document;
  // Text cells are quoted, and one that a spreadsheet would read as a formula starts with an apostrophe.
  const cell = (v) => (typeof v === 'number' ? String(v) : `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`);
  const csv = (list) => ['Paid on,Company or fund,Amount,TDS,Amount invested', ...clean(list).sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => [r.date, r.name, r.amount, r.tds, r.cost || ''].map(cell).join(','))].join('\r\n');

  if (!doc) return { summary, clean, fyOf, csv };
  const load = () => { try { return clean(JSON.parse(root.localStorage.getItem(KEY) || '[]')); } catch (_) { return []; } };
  const save = (list) => { try { root.localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (_) { return false; } };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const field = 'display:block;width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;';
  const button = 'min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;';

  const tr = (key, params) => {
    const i = root.FinosI18n;
    const raw = i && i.lang && i.lang() !== 'en' && i.t ? i.t(key, key) : key;
    return raw.replace(/\{(\w+)\}/g, (_, k) => params[k]);
  };
  function render(host, message) {
    const list = load(), today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), s = summary(list, today);
    host.innerHTML = `<section style="margin:24px 0;padding:20px;border-radius:16px;border:1px solid var(--border-soft,rgba(128,128,128,.3));">
      <h2 style="margin:0 0 12px;font-size:18px;">Dividend log</h2>
      <form style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end;font-size:13px;">
        <label>Company or fund<input name="name" required maxlength="60" style="${field}"></label>
        <label>Paid on<input name="date" type="date" required max="${today}" value="${today}" style="${field}"></label>
        <label>Amount (₹)<input name="amount" type="number" required min="0.01" step="0.01" style="${field}"></label>
        <label>TDS taken (₹)<input name="tds" type="number" min="0" step="0.01" style="${field}"></label>
        <label>Amount you invested (₹, optional)<input name="cost" type="number" min="0" step="0.01" style="${field}"></label>
        <button type="submit" style="${button}">Add dividend</button>
      </form>
      <p role="status" style="min-height:18px;margin:8px 0;font-size:13px;">${esc(message || '')}</p>
      ${!list.length ? '<p style="font-size:13px;opacity:.8;margin:0;">No dividends logged yet.</p>' : `
      <ul style="margin:0 0 12px;padding-left:18px;line-height:1.8;font-size:14px;">${s.years.map((y) => `<li>${tr('FY {fy}: {gross} received, {tds} TDS, {net} after TDS', { fy: y.fy, gross: inr(y.gross), tds: inr(y.tds), net: inr(y.net) })}</li>`).join('')}
      ${s.yields.map((y) => `<li>${tr('{name}: {pct}% on what you invested, over the last 12 months', { name: esc(y.name), pct: y.pct })}</li>`).join('')}</ul>
      ${list.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map((r) => `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--border-soft,rgba(128,128,128,.25));padding:6px 0;font-size:13px;">
        <span style="overflow-wrap:anywhere;">${esc(r.date)} · ${esc(r.name)} · ${inr(r.amount)}</span>
        <button type="button" data-edit="${esc(r.id)}" aria-label="Edit ${esc(r.name)} ${esc(r.date)}" style="${button}">Edit</button>
        <button type="button" data-del="${esc(r.id)}" aria-label="Delete ${esc(r.name)} ${esc(r.date)}" style="${button}">Delete</button></div>`).join('')}
      <button type="button" data-csv style="${button}margin-top:12px;">Download CSV</button>`}
    </section>`;
    let editing = null;
    host.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const r = load().find((x) => x.id === b.dataset.edit), form = host.querySelector('form');
      if (!r) return;
      editing = r.id;
      ['name', 'date', 'amount', 'tds', 'cost'].forEach((k) => { form.elements[k].value = r[k] || ''; });
      form.querySelector('[type=submit]').textContent = 'Save changes';
      form.elements.name.focus();
    }));
    host.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      const entry = clean([{ ...f, id: editing || `d${Date.now()}` }])[0];
      if (!entry) return render(host, 'Check the figures: the amount must be above zero and TDS cannot exceed it.');
      const rest = load().filter((r) => r.id !== editing);
      render(host, save(rest.concat(entry)) ? (editing ? 'Saved.' : 'Added.') : 'Could not save: browser storage is full or blocked.');
    });
    const get = host.querySelector('[data-csv]');
    if (get) get.addEventListener('click', () => {
      const url = root.URL.createObjectURL(new root.Blob(['\ufeff' + csv(load())], { type: 'text/csv' }));
      Object.assign(doc.createElement('a'), { href: url, download: 'dividends.csv' }).click();
      setTimeout(() => root.URL.revokeObjectURL(url), 1000);
    });
    host.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      if (!root.confirm('Delete this dividend entry?')) return;
      save(load().filter((r) => r.id !== b.dataset.del));
      render(host, 'Deleted.');
    }));
    return undefined;
  }
  const mount = () => { const host = doc.getElementById('dividend-log'); if (host) render(host); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mount); else mount();
  return { summary, clean, fyOf, csv };
});
