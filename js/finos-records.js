/* Nominee and paperwork records (IDEA-011/013): lists policies and deposits with no nominee noted. A personal record only. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosRecords = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function missingNominee(policies, deposits) {
    const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
    const blank = (v) => !String(v == null ? '' : v).trim();
    return list(policies).filter((p) => blank(p.nominee)).map((p) => String(p.provider || 'Policy'))
      .concat(list(deposits).filter((d) => blank(d.nominee)).map((d) => String(d.label || d.bank || 'Deposit')));
  }
  /** Whole days since the entry was added or last confirmed (IDEA-012); null when it carries no usable date. */
  function ageDays(entry, now) {
    const t = Date.parse((entry && (entry.checked_at || entry.added_at || entry.addedAt)) || '');
    return Number.isFinite(t) ? Math.max(0, Math.floor(((now || Date.now()) - t) / 864e5)) : null;
  }
  return { missingNominee, ageDays, STALE_DAYS: 90 };
});
