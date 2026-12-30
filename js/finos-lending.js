/* Lent and borrowed (IDEA-004): who owes whom, kept on this device. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosLending = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const KEY = 'finos_lending', MAX_AMOUNT = 1e12;
  function parse(raw) {
    let list;
    try { list = JSON.parse(raw); } catch (_) { return []; }
    return Array.isArray(list) ? list.filter((e) => e && typeof e.person === 'string' && (e.kind === 'lent' || e.kind === 'borrowed') && e.amount > 0 && e.amount <= MAX_AMOUNT) : [];
  }
  /** Returns the entry, or a sentence saying what is missing. */
  function make({ person, amount, kind, date }, id) {
    const name = String(person || '').trim().slice(0, 60);
    if (!name) return 'Add the person’s name.';
    if (!(amount > 0 && amount <= MAX_AMOUNT)) return 'Add an amount above zero.';
    if (kind !== 'lent' && kind !== 'borrowed') return 'Choose lent or borrowed.';
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Use a valid date.';
    return { id, person: name, amount, kind, date: date || '', settled: false };
  }
  function totals(list) {
    return list.filter((e) => !e.settled).reduce((t, e) => (e.kind === 'lent' ? { owedToYou: t.owedToYou + e.amount, youOwe: t.youOwe } : { owedToYou: t.owedToYou, youOwe: t.youOwe + e.amount }),
      { owedToYou: 0, youOwe: 0 });
  }
  /** A part repayment: what is left, settled when nothing is. Returns an error message for a bad figure. */
  function repay(entry, paid) {
    if (!(paid > 0)) return 'Add an amount above zero.';
    if (paid > entry.amount) return 'That is more than what is left.';
    const left = Math.round((entry.amount - paid) * 100) / 100;
    return Object.assign({}, entry, { amount: left || entry.amount, repaid: Math.round(((entry.repaid || 0) + paid) * 100) / 100, settled: left === 0, paidOff: left === 0 });
  }
  /** Spreadsheet file. A name starting with = + - @ is prefixed so it cannot run as a formula. */
  function toCSV(list) {
    const cell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; };
    return [['Person', 'Type', 'Amount', 'Repaid so far', 'Date', 'Settled']].concat(list.map((e) => [e.person, e.kind, e.paidOff ? 0 : e.amount, e.repaid || 0, e.date, e.settled ? 'yes' : 'no']))
      .map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
  }
  /** What to chase first: open entries by due date (undated after), settled ones last. */
  function order(list) {
    const rank = (e) => `${e.settled ? 1 : 0}${e.date || '9999-99-99'}`;
    return list.slice().sort((a, b) => rank(a).localeCompare(rank(b)));
  }
  return { KEY, parse, make, totals, repay, toCSV, order };
});
