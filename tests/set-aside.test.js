'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/finos-subscriptions.js');

test('set aside: yearly and quarterly bills only, spread over the months left, shared cost, rolls forward', () => {
  const sub = (name, amount, cycle, nextDate, extra) => S.normalize({ name, amount, cycle, nextDate, status: 'active', ...extra });
  const list = [sub('Insurance', 12000, 'yearly', '2027-06-27'), sub('Netflix', 649, 'monthly', '2027-01-01'), sub('Old', 1200, 'yearly', '2026-01-10'), sub('Off', 500, 'yearly', '2027-01-01', { status: 'cancelled' })];
  const plan = S.setAside(list, '2026-12-27');
  assert.deepStrictEqual(plan.rows.map((r) => [r.name, r.months, r.monthly, r.due]), [['Old', 1, 1200, '2027-01-10'], ['Insurance', 6, 2000, '2027-06-27']]);
  assert.strictEqual(plan.total, 3200);
  assert.deepStrictEqual(S.setAside(null, '2026-12-27'), { rows: [], total: 0 });
});

test('price history: a changed price is kept with its date; a cycle change is not a price rise', () => {
  const make = (amount, cycle, extra) => S.normalize({ id: 'n', name: 'N', amount, cycle, nextDate: '2027-01-01', status: 'active', ...extra });
  const first = make(499, 'monthly');
  const second = S.reprice(first, make(649, 'monthly'), '2026-12-27');
  assert.deepStrictEqual(second.prices, [{ amount: 499, until: '2026-12-27' }]);
  assert.deepStrictEqual(S.reprice(second, make(649, 'monthly'), '2027-01-05').prices, second.prices);
  assert.strictEqual(S.reprice(second, make(6000, 'yearly'), '2027-01-05').prices.length, 1);
  assert.deepStrictEqual(S.normalize(second).prices, second.prices, 'survives a reload');
  assert.strictEqual(make(1, 'monthly', { prices: [{ amount: -1, until: 'x' }] }).prices, undefined);
});
