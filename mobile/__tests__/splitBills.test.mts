import test from 'node:test';
import assert from 'node:assert/strict';
import { incomeAverage, monthSpend, normalizeAll, normalizeRecords } from '../lib/budget.ts';

const bill = { id: 'a', date: '2026-12-01', amount: 900, type: 'expense', category: 'Food & Dining',
  splits: [{ category: 'Food & Dining', amount: 600 }, { category: 'Groceries', amount: 300 }] };

test('the list keeps one row; totals go under each category', () => {
  const rows = normalizeRecords([bill]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].amount, 900);
  assert.deepEqual(monthSpend(rows, '2026-12'), { byCat: { 'Food & Dining': 600, Groceries: 300 }, total: 900 });
  assert.deepEqual(normalizeAll([bill]).map(t => t.id), ['a#1', 'a#2']);
});
test('parts that no longer add up are ignored', () => {
  const rows = normalizeRecords([{ ...bill, amount: 1000 }]);
  assert.equal(rows[0].parts, undefined);
  assert.deepEqual(monthSpend(rows, '2026-12').byCat, { 'Food & Dining': 1000 });
});

test('income average skips unlogged months and counts a logged month with no income as zero', () => {
  const t = [
    { id: '1', date: '2026-11-05', amount: 60000, kind: 'income' as const, category: 'Income', label: '' },
    { id: '2', date: '2026-10-05', amount: 500, kind: 'expense' as const, category: 'Transport', label: '' },
  ];
  assert.deepEqual(incomeAverage(t, 6, new Date(2026, 11, 28)), { average: 30000, months: 2 });
  assert.equal(incomeAverage([], 6, new Date(2026, 11, 28)), null);
});
