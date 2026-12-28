'use strict';
const test = require('node:test');
const assert = require('node:assert');
const H = require('../js/finos-hide-amounts.js');

test('hide amounts: rupee figures and grouped numbers are covered, dates, percents and counts are not', () => {
  const hit = (s) => H.spans(s).map(([a, b]) => s.slice(a, b));
  assert.deepStrictEqual(hit('Saved ₹1,50,000 and ₹ 500; goal 2.5 Cr, spent 12,000.50'), ['₹1,50,000', '₹ 500', '2.5 Cr', '12,000.50']);
  assert.deepStrictEqual(hit('On 2026-12-27 at 7.1% for 12 months, 3 goals, FY 2025-26'), []);
});
