'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parse, make, totals } = require('../js/finos-lending.js');

test('an entry needs a name and an amount', () => {
  assert.strictEqual(make({ person: ' ', amount: 5, kind: 'lent' }, 1), 'Add the person’s name.');
  assert.strictEqual(make({ person: 'A', amount: 0, kind: 'lent' }, 1), 'Add an amount above zero.');
  assert.strictEqual(make({ person: 'A', amount: null, kind: 'lent' }, 1), 'Add an amount above zero.');
  assert.strictEqual(make({ person: 'A', amount: 5, kind: 'lent', date: '1/2/26' }, 1), 'Use a valid date.');
  assert.strictEqual(make({ person: ' Ravi ', amount: 500, kind: 'lent' }, 7).person, 'Ravi');
});
test('totals count only what is still open', () => {
  const list = [{ person: 'a', amount: 100, kind: 'lent' }, { person: 'b', amount: 40, kind: 'borrowed' }, { person: 'c', amount: 900, kind: 'lent', settled: true }];
  assert.deepStrictEqual(totals(list), { owedToYou: 100, youOwe: 40 });
});
test('damaged storage gives an empty list', () => {
  for (const raw of [null, '{', '{}', '[null,{"person":1}]']) assert.deepStrictEqual(parse(raw), []);
});

test('a part repayment reduces what is left and settles at zero; CSV cannot run formulas', () => {
  const L = require('../js/finos-lending.js');
  const a = L.repay({ person: '=1+1', amount: 100, kind: 'lent', date: '', settled: false }, 40);
  assert.deepStrictEqual([a.amount, a.repaid, a.settled], [60, 40, false]);
  const b = L.repay(a, 60);
  assert.deepStrictEqual([b.settled, b.repaid], [true, 100]);
  assert.strictEqual(typeof L.repay(a, 61), 'string');
  assert.strictEqual(typeof L.repay(a, NaN), 'string');
  assert.match(L.toCSV([a]), /"'=1\+1","lent","60","40","","no"/);
});

test('the list shows what to chase first', () => {
  const L = require('../js/finos-lending.js');
  const got = L.order([{ person: 'none' }, { person: 'done', date: '2026-01-01', settled: true }, { person: 'late', date: '2026-05-01' }, { person: 'soon', date: '2026-02-01' }]);
  assert.deepStrictEqual(got.map((e) => e.person), ['soon', 'late', 'none', 'done']);
});

test('a loan repaid in parts exports nothing left and the full sum repaid', () => {
  const L = require('../js/finos-lending.js');
  const done = L.repay(L.repay({ person: 'A', amount: 1000, kind: 'lent', date: '', settled: false }, 400), 600);
  assert.strictEqual(done.paidOff, true);
  assert.match(L.toCSV([done]), /"A","lent","0","1000","","yes"/);
});
