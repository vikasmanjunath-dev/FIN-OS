'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { cost } = require('../js/finos-fund-fee.js');

test('yearly rupee cost and ten year drag', () => {
  const r = cost({ value: 100000, ratio: 1, returnPct: 12 });
  assert.strictEqual(r.yearly, 1000);
  assert.strictEqual(r.without, Math.round(100000 * Math.pow(1.01, 120)));
  assert.strictEqual(r.drag, r.without - r.withFee);
  assert.ok(r.drag > 0);
});
test('a zero fee costs nothing, and a zero return does not divide by zero', () => {
  assert.strictEqual(cost({ monthly: 1000, ratio: 0, returnPct: 12 }).drag, 0);
  assert.strictEqual(cost({ monthly: 1000, ratio: 0, returnPct: 0 }).withFee, 120000);
});
test('missing, negative and absurd inputs give no number', () => {
  for (const bad of [{ ratio: 1, returnPct: 12 }, { value: -1, ratio: 1, returnPct: 12 }, { value: 1, ratio: 9, returnPct: 12 }, { value: 1, ratio: NaN, returnPct: 12 }, { value: 1, ratio: 1, returnPct: 99 }]) {
    assert.strictEqual(cost(bad), null);
  }
});
