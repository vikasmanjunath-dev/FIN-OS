/* A sample profile for looking around before entering anything. Offered only on an empty, signed-out device; everything it adds
   is recorded, a bar says so on the page, and removal takes back exactly what was added (edited values are kept). */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosSample = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const MARK = 'finos_sample';
  const day = (now, back) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const spend = (now) => [['Sample: rent', 'Housing', 18000, 12], ['Sample: groceries', 'Groceries', 6200, 6], ['Sample: dinner out', 'Food & Dining', 1400, 3], ['Sample: metro card', 'Transport', 900, 2], ['Sample: internet', 'Bills & Utilities', 850, 1]]
    .map(([description, category, amount, back], i) => ({ id: `sample-${i}`, description, category, amount, type: 'expense', date: day(now, back) }));
  const values = (now) => ({ finos_monthly_income: '80000', finos_monthly_expense: '45000', finos_emergency_fund: '150000', finos_sip_monthly: '10000', finos_age: '29',
    finos_fd_portfolio: JSON.stringify([{ id: 'sample-fd', type: 'fd', label: 'Sample: bank FD', principal: 100000, rate: 7, startDate: day(now, 200), termMonths: 18 }]),
    finos_dividends: JSON.stringify([{ id: 'sample-div', name: 'Sample: a company', date: day(now, 40), amount: 600, tds: 0, cost: 12000 }]), finos_transactions: JSON.stringify(spend(now)) });
  const signedIn = (store) => { for (let i = 0; i < store.length; i += 1) if (/^sb-.*-auth-token$/.test(store.key(i))) return true; return false; };

  const canLoad = (store) => !signedIn(store) && Object.keys(values(new Date())).concat(MARK).every((k) => store.getItem(k) === null);
  function load(store, now = new Date()) {
    if (!canLoad(store)) return false;
    const added = values(now);
    store.setItem(MARK, JSON.stringify(added));                  // the record goes first, so a half-written load can still be removed
    Object.entries(added).forEach(([k, v]) => store.setItem(k, v));
    return true;
  }
  function remove(store) {
    let added = null;
    try { added = JSON.parse(store.getItem(MARK)); } catch (_) { /* nothing recorded */ }
    if (!added) return { removed: 0, kept: 0 };
    let removed = 0, kept = 0;
    Object.entries(added).forEach(([k, v]) => {
      const now = store.getItem(k);
      if (now === v) { store.removeItem(k); removed += 1; return; }
      if (/^finos_(transactions|fd_portfolio|dividends)$/.test(k) && now !== null) {
        const mine = JSON.parse(now).filter((t) => !/^sample-(\d+|fd|div)$/.test(t && t.id));
        if (mine.length) store.setItem(k, JSON.stringify(mine)); else store.removeItem(k);
        removed += 1;
      } else if (now !== null) kept += 1;
    });
    store.removeItem(MARK);
    return { removed, kept };
  }

  const doc = root.document;
  if (!doc) return { canLoad, load, remove, MARK };
  function bar() {
    if (doc.getElementById('finos-sample-bar') || !root.localStorage.getItem(MARK)) return;
    const box = Object.assign(doc.createElement('div'), { id: 'finos-sample-bar' });
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:sticky;top:0;z-index:100001;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center;padding:8px 12px;background:#FFB347;color:#06101F;font:700 13px system-ui,sans-serif;';
    box.append('Sample data: these are not your figures.');
    const off = box.appendChild(Object.assign(doc.createElement('button'), { type: 'button', textContent: 'Remove sample' }));
    off.style.cssText = 'min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #06101F;background:transparent;color:inherit;font:inherit;cursor:pointer;';
    off.addEventListener('click', () => { try { remove(root.localStorage); root.location.reload(); } catch (_) { off.textContent = 'Could not remove it'; } });
    doc.body.prepend(box);
  }
  const start = () => { try { bar(); } catch (_) { /* storage blocked: no sample either */ } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  return { canLoad, load, remove, MARK };
});
