'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parse, runsOf, addRun } = require('../js/finos-calc-history.js');

test('keeps five runs, newest first, without repeats', () => {
  let store = {};
  for (let i = 1; i <= 7; i++) store = addRun(store, 'sip.html', { a: String(i) }, 't' + i);
  assert.deepStrictEqual(runsOf(store, 'sip.html').map((r) => r.v.a), ['7', '6', '5', '4', '3']);
  store = addRun(store, 'sip.html', { a: '4' }, 't8');
  assert.deepStrictEqual(runsOf(store, 'sip.html').map((r) => r.v.a), ['4', '7', '6', '5', '3']);
  assert.deepStrictEqual(runsOf(store, 'emi.html'), []);
});
test('damaged storage starts clean', () => {
  for (const raw of [null, '{oops', '[1]', '"x"']) assert.deepStrictEqual(parse(raw), {});
  assert.deepStrictEqual(runsOf({ p: 'x' }, 'p'), []);
  assert.deepStrictEqual(runsOf({}, 'constructor'), []);
});
test('saved numbers fill only fields whose label is unambiguous', () => {
  const { myNumbers } = require('../js/finos-calc-history.js');
  const fields = [['a', 'Monthly Income'], ['b', 'Monthly Expenses'], ['c', 'Current Age'], ['d', 'Annual Income'], ['e', 'Spouse Monthly Income'], ['f', 'Retirement Age'], ['g', 'Monthly Investment']]
    .map(([id, label]) => ({ id, label }));
  assert.deepStrictEqual(myNumbers(fields, { income: '90000', expense: '40000', age: '31' }), { a: '90000', b: '40000', c: '31' });
  assert.deepStrictEqual(myNumbers(fields, { income: 'abc', expense: '-1', age: null }), {});
});
test('two fields for the same value are ambiguous; a slider with its box is one field', () => {
  const { myNumbers } = require('../js/finos-calc-history.js');
  const two = [{ id: 'incomeA', label: 'Monthly Income' }, { id: 'incomeB', label: 'Monthly Income' }];
  assert.deepStrictEqual(myNumbers(two, { income: '9' }), {});
  assert.deepStrictEqual(myNumbers([{ id: 'income', label: 'Monthly Income' }, { id: 'incomeNum', label: 'Monthly Income' }], { income: '9' }), { income: '9', incomeNum: '9' });
});
