/**
 * FIN-OS Indian tax calendar — generated from rules, never hardcoded to a year.   (v1.0)
 *
 *   FinosTaxDates.events('2026-10-01', '2027-12-31')  → [{date,title,sub,type:'tax'}…] sorted
 *   FinosTaxDates.next('2026-10-01')                  → first event on/after that date
 *   FinosTaxDates.fyOf('2026-05-10')                  → 2026   (FY 2026-27 starts 1 Apr 2026)
 *
 * Per financial year Y (1 Apr Y → 31 Mar Y+1):
 *   15 Jun  Y     advance tax instalment 1 (15%)       15 Jun Y+1  Form 16 / TDS certificates for FY Y
 *   15 Sep  Y     advance tax instalment 2 (45%)       31 Jul Y+1  ITR due date (individuals, no audit)
 *   15 Dec  Y     advance tax instalment 3 (75%)       31 Dec Y+1  belated / revised return window closes
 *   15 Mar  Y+1   advance tax instalment 4 (100%)
 *   31 Mar  Y+1   last day for 80C / ELSS / PPF / NPS / 80D investments to count for FY Y
 *
 * These are the statutory defaults. The government sometimes extends deadlines, and presumptive /
 * senior-citizen / audit cases differ — every event says so, and users are pointed to the Income Tax portal.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosTaxDates = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const NOTE = ' Statutory default — verify on incometax.gov.in (deadlines are sometimes extended).';

  function fyOf(dateStr) {
    // a date-only string is a calendar day, not a UTC instant (new Date('2026-04-01') is still 31 March west of UTC)
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr));
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(dateStr);
    return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  }
  const fyLabel = (y) => `FY ${y}-${pad((y + 1) % 100)}`;

  function forFY(y) {
    const L = fyLabel(y);
    return [
      { date: iso(y, 6, 15),     title: `Advance Tax Q1 (${L})`,        sub: '15% of estimated annual tax due if your liability exceeds ₹10,000.' + NOTE },
      { date: iso(y, 9, 15),     title: `Advance Tax Q2 (${L})`,        sub: 'Cumulative 45% of annual tax liability due.' + NOTE },
      { date: iso(y, 12, 15),    title: `Advance Tax Q3 (${L})`,        sub: 'Cumulative 75% of annual tax liability due.' + NOTE },
      { date: iso(y + 1, 3, 15), title: `Advance Tax Q4 (${L})`,        sub: 'Cumulative 100% of annual tax liability due.' + NOTE },
      { date: iso(y + 1, 3, 31), title: `Tax-saving deadline (${L})`,   sub: 'Last date for 80C (ELSS, PPF, EPF top-up), NPS and 80D investments to count for this year.' },
      { date: iso(y + 1, 6, 15), title: `Form 16 due from employer (${L})`, sub: 'Employers must issue Form 16 by this date. Needed to file your return.' },
      { date: iso(y + 1, 7, 31), title: `ITR filing deadline (${L})`,   sub: 'Due date for individuals not requiring an audit. File before this to avoid late fees.' + NOTE },
      { date: iso(y + 1, 12, 31), title: `Belated / revised ITR closes (${L})`, sub: 'Last chance to file a late or revised return for this year (late fee applies).' + NOTE },
    ].map((e) => Object.assign(e, { type: 'tax' }));
  }

  function events(from, to) {
    const a = from || iso(new Date().getFullYear(), 1, 1);
    const b = to || iso(new Date().getFullYear() + 1, 12, 31);
    const out = [];
    for (let y = fyOf(a) - 1; y <= fyOf(b); y++) out.push(...forFY(y));   // y-1: its ITR/Form 16/belated dates fall in later years
    const own = typeof localStorage === 'undefined' ? [] : installments(saved().tax, saved().tds);
    if (own.length) out.forEach((e) => { const q = /^Advance Tax Q(\d)/.exec(e.title); if (q) e.sub = `₹${own[q[1] - 1].pay.toLocaleString('en-IN')} to pay by your estimate. ` + e.sub; });
    return out.filter((e) => e.date >= a && e.date <= b).sort((x, y) => x.date.localeCompare(y.date));
  }

  function next(from) {
    const a = from || new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const y = fyOf(a);
    return events(a, iso(y + 2, 12, 31))[0] || null;
  }

  /* Cumulative advance tax from the person's own estimate: 15/45/75/100% of the tax left after TDS; none at ₹10,000 or less. */
  function installments(annualTax, tds) {
    const due = Math.max(0, (Number(annualTax) || 0) - (Number(tds) || 0));
    if (!(due > 10000) || !Number.isFinite(due)) return [];
    let paid = 0;
    return [15, 45, 75, 100].map((pct) => { const total = Math.round(due * pct / 100), pay = total - paid; paid = total; return { pct, total, pay }; });
  }

  /* The card on the tax page. It saves the estimate, and the four due dates then carry their amounts. */
  const KEY = 'finos_advance_tax';
  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (_) { return {}; } }
  function card(host) {
    const s = saved(), field = 'min-height:44px;width:160px;padding:8px 10px;border-radius:10px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;';
    host.innerHTML = `<section style="margin:24px 0;padding:20px;border-radius:16px;border:1px solid var(--border-soft,rgba(128,128,128,.3));">
      <h2 style="margin:0 0 6px;font-size:18px;">Advance tax: what to pay and when</h2>
      <p style="margin:0 0 12px;font-size:13px;opacity:.8;">Enter your own estimate for this year. Saved on this device.</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;">
        <label style="display:grid;gap:4px;font-size:13px;">Total tax for the year (₹)<input type="number" min="0" id="at-tax" style="${field}"></label>
        <label style="display:grid;gap:4px;font-size:13px;">TDS already or to be deducted (₹)<input type="number" min="0" id="at-tds" style="${field}"></label>
      </div><ul id="at-out" role="status" style="margin:12px 0 0;padding-left:18px;font-size:13.5px;line-height:1.8;"></ul></section>`;
    const tax = host.querySelector('#at-tax'), tds = host.querySelector('#at-tds'), out = host.querySelector('#at-out');
    tax.value = s.tax || ''; tds.value = s.tds || '';
    const paint = () => {
      const rows = installments(tax.value, tds.value), y = fyOf(new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10));
      const dates = [`15 Jun ${y}`, `15 Sep ${y}`, `15 Dec ${y}`, `15 Mar ${y + 1}`];
      out.innerHTML = rows.length ? rows.map((r, i) => `<li>${dates[i]}: pay <b>₹${r.pay.toLocaleString('en-IN')}</b> (${r.pct}% of the total by then)</li>`).join('')
        : tax.value ? '<li>No advance tax: ₹10,000 or less is left after TDS.</li>' : '';
      try { localStorage.setItem(KEY, JSON.stringify({ tax: tax.value, tds: tds.value })); } catch (_) { /* storage full or blocked */ }
    };
    host.addEventListener('input', paint);
    paint();
  }
  if (typeof document !== 'undefined') {
    const mount = () => { const host = document.getElementById('advance-tax'); if (host) card(host); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  }

  return { events, next, forFY, fyOf, fyLabel, installments };
});
