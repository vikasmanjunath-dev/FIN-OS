/* "Show the working" (IDEA-010): the EMI and SIP formulas with the person's own numbers in them. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosWorking = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const six = (n) => Number(n.toPrecision(6)).toString();
  /** Lines of plain text, or null when the numbers cannot be worked. kind: 'emi' | 'sip'. */
  function lines(kind, amount, annualPct, years) {
    if (![amount, annualPct, years].every(Number.isFinite) || !(amount > 0) || annualPct < 0 || !(years > 0)) return null;
    const n = years * 12, r = annualPct / 1200;
    const head = [`Monthly rate r = ${annualPct}% ÷ 12 = ${six(r)}`, `Months n = ${years} × 12 = ${n}`];
    if (r === 0) {
      const result = kind === 'emi' ? amount / n : amount * n;
      return head.concat(kind === 'emi' ? `With no interest: ${rupees(amount)} ÷ ${n} = ${rupees(result)} a month` : `With no return: ${rupees(amount)} × ${n} = ${rupees(result)}`);
    }
    const g = Math.pow(1 + r, n);
    head.push(`Growth g = (1 + r) to the power n = ${six(g)}`);
    if (kind === 'emi') {
      return head.concat(`EMI = loan × r × g ÷ (g − 1)`, `= ${rupees(amount)} × ${six(r)} × ${six(g)} ÷ ${six(g - 1)}`, `= ${rupees(amount * r * g / (g - 1))} a month`);
    }
    return head.concat(`Value = monthly × (g − 1) ÷ r × (1 + r)`, `= ${rupees(amount)} × ${six(g - 1)} ÷ ${six(r)} × ${six(1 + r)}`,
      `= ${rupees(amount * ((g - 1) / r) * (1 + r))}`, 'Each instalment is counted at the start of its month.');
  }

  function init() {
    const doc = root.document;
    const tag = doc.querySelector('script[data-working]');
    const kind = tag && tag.getAttribute('data-working');
    const ids = kind === 'emi' ? ['loanNum', 'rateNum', 'timeNum'] : kind === 'sip' ? ['monthlyNum', 'rateNum', 'timeNum'] : null;
    if (!ids || !ids.every((id) => doc.getElementById(id))) return;
    const box = doc.createElement('details');
    box.id = 'calc-working';
    box.style.cssText = 'margin:20px 0;padding:0 16px;border-radius:16px;border:2px solid var(--border-medium);color:var(--text-primary)';
    const head = doc.createElement('summary');
    head.textContent = 'Show the working';
    head.style.cssText = 'min-height:44px;line-height:44px;font-weight:700;cursor:pointer';
    const body = doc.createElement('div');
    body.style.cssText = 'padding-bottom:12px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums';
    box.append(head, body);
    const paint = () => {
      if (!box.open) return;
      const worked = lines(kind, ...ids.map((id) => Number(doc.getElementById(id).value || NaN)));
      body.textContent = '';
      (worked || ['Fill in all three numbers to see the working.']).forEach((text) => { const p = doc.createElement('p'); p.textContent = text; p.style.margin = '6px 0'; body.appendChild(p); });
    };
    box.addEventListener('toggle', paint);
    ['input', 'change'].forEach((type) => doc.addEventListener(type, paint));
    (doc.querySelector('main') || doc.body).appendChild(box);
  }
  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'complete') init(); else root.addEventListener('load', init);
  }
  return { lines };
});
