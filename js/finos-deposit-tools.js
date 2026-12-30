/* Small deposit helpers used by the FD, PPF and EPF trackers. Pure functions; every result is an estimate. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosDepositTools = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* A rate typed by the person: blank or unusable gives the fallback; 0 is allowed. */
  const rateOr = (raw, fallback) => { const n = Number(raw); return raw === null || raw === undefined || String(raw).trim() === '' || !Number.isFinite(n) || n < 0 || n > 20 ? fallback : n; };

  /* When the person last changed a rate, as a sentence. Empty for the built-in rate or an unreadable date. */
  const changedOn = (raw) => {
    const t = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? Date.parse(`${raw}T00:00:00`) : NaN;
    return Number.isNaN(t) ? '' : `You changed this rate on ${new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  };
  const today = (now = new Date()) => new Date(now.getTime() - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  /* Month-wise totals of what matures: [{ key:'2027-03', label:'March 2027', total, share }] with share against the biggest month. */
  function monthBars(items) {
    const by = new Map();
    (Array.isArray(items) ? items : []).forEach((i) => {
      const key = String((i && i.date) || '').slice(0, 7), value = Number(i && i.value);
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(key) && value > 0 && Number.isFinite(value)) by.set(key, (by.get(key) || 0) + value);
    });
    const max = Math.max(0, ...by.values());
    return [...by].sort(([a], [b]) => a.localeCompare(b)).map(([key, total]) => ({ key, label: `${MONTHS[+key.slice(5) - 1]} ${key.slice(0, 4)}`, total, share: total / max }));
  }

  /* PPF interest for a month is on the lowest balance from the 5th to month end. Speaks only from the 25th to the 5th. */
  function ppfNudge(date, rate, amount = 150000) {
    const day = date.getDate();
    if (day > 5 && day < 25) return null;
    const due = new Date(date.getFullYear(), date.getMonth() + (day >= 25 ? 1 : 0), 5);
    return { by: `5 ${MONTHS[due.getMonth()]}`, monthInterest: Math.round((amount * rate) / 100 / 12), amount };
  }

  return { rateOr, monthBars, ppfNudge, changedOn, today };
});
