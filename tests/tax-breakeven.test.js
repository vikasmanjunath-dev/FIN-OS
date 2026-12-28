'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/finos-taxcore.js');

test('break-even deduction: at it the old regime costs no more than the new, one rupee less it costs more', () => {
  for (let income = 300000; income <= 60000000; income = Math.round(income * 1.19)) {
    const d = T.breakEvenDeduction(income), target = T.taxNew(income - T.STD_NEW);
    assert.ok(T.taxOld(income - T.STD_OLD - d) <= target, `at ${income}`);
    if (d > 0) assert.ok(T.taxOld(income - T.STD_OLD - d + 1) > target, `below at ${income}`);
  }
  assert.strictEqual(T.breakEvenDeduction(0), 0);
});
