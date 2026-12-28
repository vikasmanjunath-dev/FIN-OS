'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/finos-taxdates.js');

test('advance tax: 15/45/75/100% cumulative of tax after TDS, nothing at 10,000 or less', () => {
  const rows = T.installments(150000, 49999);
  assert.deepStrictEqual(rows.map((r) => r.total), [15000, 45000, 75001, 100001]);
  assert.strictEqual(rows.reduce((s, r) => s + r.pay, 0), 100001);
  assert.deepStrictEqual(T.installments(60000, 50000), []);
  assert.deepStrictEqual(T.installments('', null), []);
});
