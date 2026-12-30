'use strict';
const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/finos-dividends.js');

test('dividends: April–March totals with TDS, yield on the latest cost over 12 months, bad rows dropped', () => {
  const r = (date, amount, tds, cost, name = 'ITC') => ({ id: date, name, date, amount, tds, cost });
  const s = D.summary([r('2026-03-31', 100, 10, 0), r('2026-04-01', 200, 20, 5000), r('2026-12-01', 300, 0, 10000), r('bad', 1, 0, 0), r('2026-05-01', 5, 9, 0)], '2026-12-27');
  assert.deepStrictEqual(s.years, [{ fy: '2026-27', gross: 500, tds: 20, net: 480 }, { fy: '2025-26', gross: 100, tds: 10, net: 90 }]);
  assert.deepStrictEqual(s.yields, [{ name: 'ITC', pct: 6 }]);
  assert.strictEqual(D.fyOf('2099-05-01'), '2099-00');
});

test('dividends CSV: oldest first, quotes doubled, a name that looks like a formula is defused', () => {
  const rows = D.csv([{ name: '=HYPERLINK("x")', date: '2026-05-02', amount: 10, tds: 1, cost: 0 }, { name: 'ITC', date: '2026-04-01', amount: 5.5, tds: 0, cost: 100 }]).split('\r\n');
  assert.deepStrictEqual(rows.slice(1), ['"2026-04-01","ITC",5.5,0,100', '"2026-05-02","\'=HYPERLINK(""x"")",10,1,""']);
});
