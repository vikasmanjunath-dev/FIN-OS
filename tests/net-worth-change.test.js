'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(values) {
  const data = new Map(Object.entries(values));
  const localStorage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
  const window = { localStorage };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js/finos-net-worth.js'), 'utf8'),
    { window, localStorage, document: { addEventListener() {}, dispatchEvent() {} }, CustomEvent: class {}, console });
  return window.FinosNetWorth;
}

test('a snapshot keeps the split, with loans counted against it', () => {
  const [snap] = load({ finos_cash_value: '1000', finos_home_loan: '400' }).snapshotToday();
  assert.strictEqual(snap.value, 600);
  assert.strictEqual(snap.parts.finos_cash_value, 1000);
  assert.strictEqual(snap.parts.finos_home_loan, -400);
});

test('changes are listed largest first; a paid-down loan is a gain; old snapshots give no list', () => {
  const nw = load({});
  const rows = nw.partsChange({ parts: { finos_cash_value: 100, finos_home_loan: -500 } }, { parts: { finos_cash_value: 90, finos_home_loan: -200 } });
  assert.strictEqual(rows.map((r) => r.change).join(), "300,-10"); // joined: the array comes from another realm
  assert.strictEqual(nw.partsChange({ value: 1 }, { parts: {} }), null);
});
