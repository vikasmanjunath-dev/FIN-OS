/* Financial-year summary for the tax return: trades, gross and net profit, charges and F&O turnover (sum of absolute gross
   profit and loss per trade). April to March. A starting figure for a CA, not a filing. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.FinosFY = api;
    root.exportFYSummary = function () {
      let trades = [];
      try { trades = JSON.parse(root.localStorage.getItem('tradebook_trades') || '[]'); } catch (_) { /* unreadable: treated as empty */ }
      const rows = api.summary(trades);
      if (!rows.length) return root.alert('No trades with a date and a result yet.');
      const url = URL.createObjectURL(new Blob([api.csv(rows)], { type: 'text/csv' }));
      Object.assign(root.document.createElement('a'), { href: url, download: 'tradebook_fy_summary.csv' }).click();
      return setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const FNO = ['Futures', 'CE', 'PE', 'Currency', 'Commodity'];
  const fyOf = (iso) => { const y = +iso.slice(0, 4), s = +iso.slice(5, 7) >= 4 ? y : y - 1; return `${s}-${String((s + 1) % 100).padStart(2, '0')}`; };
  const number = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

  function summary(trades) {
    const by = new Map();
    (Array.isArray(trades) ? trades : []).forEach((t) => {
      const gross = number(t && t.gross), net = number(t && t.net);
      if (!t || !/^\d{4}-\d{2}-\d{2}/.test(t.date) || (gross === null && net === null)) return;
      const segment = FNO.includes(t.instrumentType) ? 'F&O, currency, commodity' : 'Equity and ETF';
      const key = `${fyOf(t.date)}|${segment}`;
      const row = by.get(key) || { fy: fyOf(t.date), segment, trades: 0, gross: 0, charges: 0, net: 0, turnover: 0 };
      const g = gross === null ? net : gross, n = net === null ? gross : net;
      row.trades += 1; row.gross += g; row.net += n; row.charges += g - n; row.turnover += Math.abs(g);
      by.set(key, row);
    });
    const round = (v) => Math.round(v * 100) / 100;
    return [...by.values()].map((r) => ({ ...r, gross: round(r.gross), charges: round(r.charges), net: round(r.net), turnover: round(r.turnover) }))
      .sort((a, b) => b.fy.localeCompare(a.fy) || a.segment.localeCompare(b.segment));
  }

  /* Headings are fixed and every other cell is a number or one of two segment names, so no cell can run as a formula. */
  const csv = (rows) => ['Financial year,Segment,Trades,Gross P&L,Charges,Net P&L,Turnover (sum of absolute gross P&L)',
    ...rows.map((r) => [r.fy, `"${r.segment}"`, r.trades, r.gross, r.charges, r.net, r.turnover].join(',')),
    '"Check with a CA. Equity delivery trades are usually capital gains, not business turnover."'].join('\r\n');

  return { summary, csv, fyOf };
});
