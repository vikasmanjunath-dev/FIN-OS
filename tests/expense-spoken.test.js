'use strict';
const test = require('node:test');
const assert = require('node:assert');

const mem = new Map();
global.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const B = require('../js/finos-budget.js');

test('a spoken expense is parsed, questions are not, and saving adds one dated entry', () => {
  assert.deepStrictEqual(B.parseSpoken('spent ₹1,250 on lunch'), { amount: 1250, description: 'lunch', category: 'Food & Dining' });
  assert.deepStrictEqual(B.parseSpoken('Add expense 500 petrol'), { amount: 500, description: 'petrol', category: 'Transport' });
  for (const q of ['spent 9000 last month, is that too much?', 'how much have I spent on food', 'spent 0 on tea', 'paid 100 per day']) assert.strictEqual(B.parseSpoken(q), null, q);
  assert.strictEqual(B.addExpense({ amount: 250, description: 'tea', category: 'Nope' }, new Date(2026, 11, 28)), true);
  const [t] = B.transactions();
  assert.deepStrictEqual([t.amount, t.category, t.date], [250, 'Other', '2026-12-28']);
});
