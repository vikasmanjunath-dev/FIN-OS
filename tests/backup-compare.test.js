'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { compare, describe } = require('../js/finos-backup-compare.js');

test('counts and newest dates on both sides', () => {
  const rows = compare({ finos_transactions: [{ date: '2026-12-01' }, { date: '2026-12-20' }] }, { finos_transactions: '[{"date":"2026-11-05"}]', finos_name: 'x' });
  assert.deepStrictEqual(rows, [{ key: 'finos_transactions', name: 'transactions', here: 2, file: 1, hereNewest: '2026-12-20', fileNewest: '2026-11-05', inFile: true }]);
  assert.match(describe(rows), /transactions: 2 \(newest 2026-12-20\) here, 1 \(newest 2026-11-05\) in file/);
});
test('lists only on this device are not claimed to be replaced; damaged values are skipped', () => {
  const rows = compare({ finos_goals: [1] }, { finos_bad: '{oops' });
  assert.strictEqual(rows.length, 1);
  assert.match(describe(rows), /holds no lists/);
  assert.deepStrictEqual(compare(null, undefined), []);
});
