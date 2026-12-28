import test from 'node:test';
import assert from 'node:assert/strict';
import { maskAmounts } from '../lib/maskAmounts.ts';

test('rupee, grouped and lakh figures are covered', () => {
  assert.equal(maskAmounts('Net worth ₹12,45,000'), 'Net worth ₹••••');
  assert.equal(maskAmounts('₹1.25Cr · −₹2.50L'), '₹•••• · −₹••••');
  assert.equal(maskAmounts('1,200 a month'), '•••• a month');
  assert.equal(maskAmounts('about 3 lakh or 2.5 Cr'), 'about 3 lakh or ••••');
});
test('rates, years, dates and counts stay readable', () => {
  for (const s of ['8.75% p.a.', '20 years', '2026-12-27', '3 of 12', '80C and 24(b)']) assert.equal(maskAmounts(s), s);
});
