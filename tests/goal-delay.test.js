'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../js/finos-life-goals.js');

test('starting six months late costs more each month, and matches the annuity formula', () => {
  const out = G.plan({ returnRate: 0.12, goals: [{ name: 'Car', amount: 1000000, years: 5, inflation: 0.06 }, { name: 'Soon', amount: 1000, years: 0.5, inflation: 0 }] });
  const [car, soon] = out.goals || out.processed;
  const r = 0.12 / 12, n = 54;
  const expected = Math.ceil(car.netTarget / (((1 + r) ** n - 1) / r * (1 + r)) / 500) * 500;
  assert.strictEqual(car.sipLater, expected);
  assert.ok(car.sipLater > car.sipNeeded);
  assert.strictEqual(soon.sipLater, null);
});
