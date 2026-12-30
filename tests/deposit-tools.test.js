'use strict';
const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/finos-deposit-tools.js');

test('month bars add up to the list, sorted by month, with bad rows left out', () => {
  const b = D.monthBars([{ date: '2027-03-31', value: 100 }, { date: '2027-01-02', value: 400 }, { date: '2027-03-01', value: 100 }, { date: 'x', value: 5 }, { date: '2027-05-01', value: 0 }]);
  assert.deepStrictEqual(b, [{ key: '2027-01', label: 'January 2027', total: 400, share: 1 }, { key: '2027-03', label: 'March 2027', total: 200, share: 0.5 }]);
  assert.deepStrictEqual(D.monthBars([]), []);
});

test('PPF nudge speaks from the 25th to the 5th only; rate is editable and blank safe', () => {
  assert.strictEqual(D.ppfNudge(new Date(2026, 11, 10), 7.1), null);
  assert.deepStrictEqual(D.ppfNudge(new Date(2026, 11, 27), 7.1), { by: '5 January', monthInterest: 888, amount: 150000 });
  assert.strictEqual(D.ppfNudge(new Date(2027, 3, 3), 7.1).by, '5 April');
  assert.deepStrictEqual(['', null, 'abc', -1, 99, 0, '7.5'].map((v) => D.rateOr(v, 8.25)), [8.25, 8.25, 8.25, 8.25, 8.25, 0, 7.5]);
});

test('rate change date: a sentence for a real date, nothing otherwise', () => {
  const D2 = require('../js/finos-deposit-tools.js');
  assert.match(D2.changedOn('2026-12-29'), /^You changed this rate on 29 December 2026\.$/);
  assert.strictEqual(D2.changedOn(null), '');
  assert.strictEqual(D2.changedOn('<img>'), '');
  assert.strictEqual(D2.today(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
});
