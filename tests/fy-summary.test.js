'use strict';
const test = require('node:test');
const assert = require('node:assert');
const FY = require('../TradeJournal/fy-summary.js');

test('FY summary: April to March, turnover is the sum of absolute gross, segments apart', () => {
  const t = (date, gross, net, instrumentType) => ({ date, gross, net, instrumentType });
  const rows = FY.summary([t('2026-03-31', 100, 90, 'CE'), t('2026-04-01', -200, -230, 'PE'), t('2026-05-01', 500, 450, 'Futures'), t('2026-05-02', 50, 40, 'Equity'), t('', 1, 1), { date: '2026-05-03' }]);
  assert.deepStrictEqual(rows.map((r) => [r.fy, r.segment, r.trades, r.gross, r.charges, r.net, r.turnover]), [
    ['2026-27', 'Equity and ETF', 1, 50, 10, 40, 50],
    ['2026-27', 'F&O, currency, commodity', 2, 300, 80, 220, 700],
    ['2025-26', 'F&O, currency, commodity', 1, 100, 10, 90, 100],
  ]);
  assert.strictEqual(FY.csv(rows).split('\r\n').length, 5);
  assert.deepStrictEqual(FY.summary(null), []);
});
