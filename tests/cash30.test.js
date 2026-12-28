'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { collect, timeline, toICS } = require('../js/finos-cash30.js');

const base = { from: '2026-12-27' };
test('dated items inside 30 days only, across the year end', () => {
  const items = collect({ ...base, payDay: 1, income: 100, policies: [{ provider: 'LIC', annual_premium: 40, renewal_date: '2026-01-05' }, { provider: 'Far', annual_premium: 9, renewal_date: '2027-03-01' }],
    lending: [{ person: 'A', kind: 'lent', amount: 10, date: '2026-12-30' }, { person: 'B', kind: 'borrowed', amount: 7, date: '2027-01-10', settled: true }, { person: 'C', kind: 'borrowed', amount: 5 }] });
  assert.deepStrictEqual(items.map((i) => [i.date, i.amount]), [['2026-12-30', 10], ['2027-01-01', 100], ['2027-01-05', -40]]);
});
test('subscriptions use their own dates and your share', () => {
  const items = collect({ ...base, subs: [{ name: 'N', amount: 400, split: 4 }], occurrences: () => ['2027-01-02'] });
  assert.strictEqual(items[0].amount, -100);
});
test('the lowest point is found, including when it is today', () => {
  const t = timeline([{ amount: -80 }, { amount: 200 }, { amount: -10 }], 50);
  assert.deepStrictEqual([t.low, t.lowAt, t.end], [-30, 0, 160]);
  assert.strictEqual(timeline([{ amount: 5 }], 50).lowAt, -1);
});
test('damaged sources add nothing', () => {
  assert.deepStrictEqual(collect({ ...base, subs: 'x', policies: [null, { renewal_date: 'soon' }], lending: {}, deposits: [{ maturityDate: '2027-01-01', maturityValue: NaN }] }), []);
});
test('EMIs fall on the chosen day, and are left out until one is chosen', () => {
  const emis = [{ label: 'Home loan EMI', amount: 300 }, { label: 'Car loan EMI', amount: 0 }];
  assert.deepStrictEqual(collect({ ...base, emiDay: 5, emis }).map((i) => [i.date, i.label, i.amount]), [['2027-01-05', 'Home loan EMI', -300]]);
  assert.deepStrictEqual(collect({ ...base, emiDay: 0, emis }), []);
});
test('the calendar file has one all-day event per item and escapes names', () => {
  const ics = toICS([{ date: '2027-01-05', label: 'A, B; C\nEND:VCALENDAR', amount: -100000 }], new Date('2026-12-27T00:00:00Z'));
  assert.match(ics, /DTSTART;VALUE=DATE:20270105\r\n/);
  assert.match(ics, /SUMMARY:A\\, B\\; C END:VCALENDAR -₹1\\,00\\,000\r\n/);
  assert.strictEqual(ics.split('\r\n').filter((l) => l === 'END:VCALENDAR').length, 1);
});
test('calendar IDs follow the item, not its position, and long lines are folded', () => {
  const uid = (items) => toICS(items).match(/UID:[^\r]+/g);
  const rent = { date: '2027-01-05', label: 'Rent', amount: -1 };
  assert.strictEqual(uid([rent])[0], uid([{ date: '2027-01-01', label: 'Other', amount: 1 }, rent])[1]);
  assert.strictEqual(new Set(uid([rent, rent])).size, 2);
  const long = toICS([{ date: '2027-01-05', label: 'क'.repeat(80), amount: -1 }]);
  assert.ok(long.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(long.replace(/\r\n /g, '').includes('क'.repeat(80)));
});
test('pay days past the month end and 29 February land on the last day; a trial says so', () => {
  const at = (from, extra) => collect({ from, ...extra }).map((i) => [i.date, i.label]);
  assert.deepStrictEqual(at('2027-02-01', { payDay: 31, income: 1 }), [['2027-02-28', 'Salary']]);
  assert.deepStrictEqual(at('2027-02-01', { policies: [{ provider: 'L', annual_premium: 5, renewal_date: '2024-02-29' }] }), [['2027-02-28', 'L premium']]);
  assert.deepStrictEqual(at('2027-01-01', { subs: [{ name: 'N', amount: 9, status: 'trial' }], occurrences: () => ['2027-01-03'] }), [['2027-01-03', 'N (trial ends)']]);
});
