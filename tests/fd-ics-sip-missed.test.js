const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Neither helper is part of the public object, so the export line is widened for the test only.
function load(file, name, anchor, extra) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8');
  assert.ok(src.includes(anchor), `export anchor missing in ${file}`);
  const noop = () => {};
  const window = { addEventListener: noop };
  const context = vm.createContext({
    window,
    document: { readyState: 'loading', addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    location: { pathname: '/html/x.html', hostname: 'localhost' },
    setTimeout, clearTimeout, console,
  });
  vm.runInContext(src.replace(anchor, `${anchor} ${extra},`), context);
  return window[name];
}

test('maturity calendar file: date, two alerts, stable id, and no injected lines', () => {
  const FD = load('finos-fd-tracker.js', 'FinosFD', 'const FinosFD = {', '_icsFor: icsFor');
  const ics = FD._icsFor({ id: 'a1', type: 'fd', label: 'Tax; saver, 1\r\nBEGIN:VEVENT' }, '2027-03-31');
  const lines = ics.split('\r\n');
  assert.ok(lines.includes('DTSTART;VALUE=DATE:20270331'));
  assert.ok(lines.includes('UID:fd-a1@finos'));
  assert.ok(lines.includes('TRIGGER:-P30D') && lines.includes('TRIGGER:-P7D'));
  assert.strictEqual(lines.filter((l) => l === 'BEGIN:VEVENT').length, 1);
  assert.ok(lines.includes('SUMMARY:Tax\\; saver\\, 1 BEGIN:VEVENT matures'));
});

test('a SIP month marked missed is not counted as money invested', () => {
  const SIP = load('finos-sip-tracker.js', 'FinosSIPTracker', '_xirr: xirr,', '_metrics: calcSIPMetrics');
  const start = new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() - 5);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const sip = { startDate: iso(start), monthlyAmount: 5000, navAtStart: 100 };
  const second = new Date(start);
  second.setMonth(second.getMonth() + 1);

  const all = SIP._metrics(sip, 110);
  const less = SIP._metrics({ ...sip, missed: [iso(second).slice(0, 7)] }, 110);
  assert.strictEqual(all.invested, 30000);
  assert.strictEqual(less.invested, 25000);
  assert.strictEqual(Math.round(less.currentValue), 27500);
});

test('all maturities go into one calendar file with one event each', () => {
  const FD = load('finos-fd-tracker.js', 'FinosFD', 'const FinosFD = {', '_all: (list) => calendarFile(list.flatMap(([e, d]) => eventFor(e, d)))');
  const lines = FD._all([[{ id: 'a', label: 'One' }, '2027-01-01'], [{ id: 'b', label: 'Two' }, '2027-02-01']]).split('\r\n');
  assert.strictEqual(lines.filter((l) => l === 'BEGIN:VCALENDAR').length, 1);
  assert.strictEqual(lines.filter((l) => l === 'BEGIN:VEVENT').length, 2);
  assert.ok(lines.includes('UID:fd-b@finos'));
});
