'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { add, list, changes } = require('../js/finos-plan-save.js');

test('one snapshot a day; only the first of a day counts as a new plan', () => {
  const a = add([], { required: '1000', corpus: '400' }, '2026-01-01');
  assert.strictEqual(a.isNew, true);
  const b = add(a.plans, { required: '1100', corpus: '400' }, '2026-01-01');
  assert.strictEqual(b.isNew, false);
  assert.deepStrictEqual(b.plans, [{ day: '2026-01-01', required: 1100, corpus: 400 }]);
});
test('no figures, no plan; damaged storage is empty', () => {
  for (const f of [{}, { required: '0', corpus: '1' }, { required: 'x', corpus: '1' }, { required: '5', corpus: '-1' }]) assert.strictEqual(add([], f, 'd'), null);
  assert.deepStrictEqual(list('{'), []);
});
test('each plan shows what moved since the plan before it', () => {
  const rows = changes([{ day: 'b', required: 120, corpus: 40 }, { day: 'a', required: 100, corpus: 50 }]);
  assert.deepStrictEqual(rows.map((r) => [r.need, r.track]), [[20, -10], [null, null]]);
});
