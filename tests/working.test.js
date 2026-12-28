'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { lines } = require('../js/finos-working.js');

test('EMI and SIP working end on the known results', () => {
  assert.strictEqual(lines('emi', 2500000, 10.5, 5).at(-1), '= ₹53,735 a month');
  assert.ok(lines('sip', 5000, 12, 10).includes('= ₹11,61,695'));
});
test('zero rate is worked without the formula; bad input gives nothing', () => {
  assert.strictEqual(lines('emi', 120000, 0, 1).at(-1), 'With no interest: ₹1,20,000 ÷ 12 = ₹10,000 a month');
  assert.strictEqual(lines('sip', 1000, 0, 1).at(-1), 'With no return: ₹1,000 × 12 = ₹12,000');
  for (const bad of [[0, 10, 5], [1, -1, 5], [1, 10, 0], [NaN, 10, 5]]) assert.strictEqual(lines('emi', ...bad), null);
});
