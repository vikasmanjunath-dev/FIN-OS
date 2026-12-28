'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { missingNominee, ageDays } = require('../js/finos-records.js');

test('lists only entries without a nominee, policies first', () => {
  assert.deepStrictEqual(missingNominee([{ provider: 'LIC' }, { provider: 'Star', nominee: 'A' }], [{ label: 'SBI FD', nominee: '  ' }, { bank: 'PO', nominee: 'B' }]), ['LIC', 'SBI FD']);
});
test('damaged or empty storage gives an empty list', () => {
  assert.deepStrictEqual(missingNominee(null, 'x'), []);
  assert.deepStrictEqual(missingNominee([null, 3], {}), []);
});
test('age uses the latest confirmation and ignores bad dates', () => {
  const now = Date.parse('2026-12-27T00:00:00Z');
  assert.strictEqual(ageDays({ added_at: '2026-12-17T00:00:00Z' }, now), 10);
  assert.strictEqual(ageDays({ added_at: '2026-01-01T00:00:00Z', checked_at: '2026-12-27T00:00:00Z' }, now), 0);
  assert.strictEqual(ageDays({ added_at: 'yesterday' }, now), null);
  assert.strictEqual(ageDays(null, now), null);
});
