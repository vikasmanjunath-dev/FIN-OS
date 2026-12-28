'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js/finos-fd-tracker.js'), 'utf8'),
  { window, document: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, console });
const cover = (entries, spend) => window.FinosFD._emergencyCover(entries, spend);
const dep = (type, value, emergency = true) => ({ type, emergency, metrics: { currentValue: value } });

test('only marked, breakable deposits count', () => {
  const got = cover([dep('fd', 90000), dep('rd', 30000), dep('fd', 500, false), dep('ppf', 100000), dep('nsc', 100000)], 40000);
  assert.strictEqual(got.total, 120000);
  assert.strictEqual(got.months, 3);
});
test('no spending figure or nothing marked gives no months', () => {
  assert.strictEqual(cover([dep('fd', 1000)], null).months, null);
  assert.strictEqual(cover([dep('fd', 1000)], -5).months, null);
  assert.strictEqual(cover([], 40000).total, 0);
});
test('deposits are added up per goal; untagged ones are left out', () => {
  const rows = window.FinosFD._totalsByGoal([{ goal: 'Car', metrics: { currentValue: 5 } }, { goal: 'Car', metrics: { currentValue: 7 } }, { metrics: { currentValue: 9 } }]);
  assert.strictEqual(rows.map((r) => r.goal + ':' + r.total).join(), 'Car:12');
});
