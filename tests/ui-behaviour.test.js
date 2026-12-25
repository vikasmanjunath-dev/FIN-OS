'use strict';
// Behaviour added by the Dec 2026 UI pass: the dialog keyboard helper and the delete confirmation.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const load = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');

function dialog() {
  const listeners = {}; let observed; const doc = {
    activeElement: null, addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
  };
  const node = () => ({ isConnected: true, getClientRects: () => [1], focus() { doc.activeElement = this; } });
  const inside = [node(), node()]; const opener = node(); const state = { open: false, closed: 0 };
  const el = { querySelectorAll: () => inside, contains: (n) => inside.includes(n) };
  const ctx = { window: {}, document: doc, setTimeout: (fn) => fn(), Array, MutationObserver: class { constructor(fn) { observed = fn; } observe() {} } };
  vm.runInNewContext(load('js/finos-dialog-keys.js'), ctx);
  ctx.window.FinosDialogKeys(el, () => state.open, () => { state.closed += 1; state.open = false; observed(); });
  const key = (k, shiftKey) => { let stopped = false; listeners.keydown.forEach((fn) => fn({ key: k, shiftKey, preventDefault: () => { stopped = true; } })); return stopped; };
  const show = () => { opener.focus(); listeners.focusin.forEach((fn) => fn({ target: opener })); state.open = true; observed(); };
  return { doc, inside, opener, state, key, show };
}

test('dialog: focus moves in, Tab wraps both ways, Escape closes and focus returns', () => {
  const d = dialog(); d.show();
  assert.strictEqual(d.doc.activeElement, d.inside[0]);
  assert.ok(d.key('Tab', true)); assert.strictEqual(d.doc.activeElement, d.inside[1]);
  assert.ok(d.key('Tab', false)); assert.strictEqual(d.doc.activeElement, d.inside[0]);
  d.key('Escape'); assert.strictEqual(d.state.closed, 1);
  assert.strictEqual(d.doc.activeElement, d.opener);
});

test('dialog: keys are left alone while it is closed', () => {
  const d = dialog();
  assert.strictEqual(d.key('Tab', false), false);
  d.key('Escape'); assert.strictEqual(d.state.closed, 0);
});

test('tax positions: deleting asks first, and "Cancel" keeps the position', () => {
  const store = { finos_harvest_positions: JSON.stringify([{ id: 'a1', name: 'Fund A', qty: 1, buyPrice: 1, cmp: 1, buyDate: '2025-01-01', assetType: 'equity' }]) };
  const asked = []; let answer = false;
  const ctx = {
    window: { confirm: (m) => { asked.push(m); return answer; }, addEventListener() {} },
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
    document: { getElementById: () => null, addEventListener() {} }, console,
  };
  vm.runInNewContext(load('js/finos-tax-harvest.js'), ctx);
  const api = ctx.window.FinosTaxHarvest;
  try { api._deletePosition('a1'); } catch { /* redraw needs a page */ }
  assert.match(asked[0], /Fund A/);
  assert.strictEqual(JSON.parse(store.finos_harvest_positions).length, 1);
  answer = true;
  try { api._deletePosition('a1'); } catch { /* redraw needs a page */ }
  assert.strictEqual(JSON.parse(store.finos_harvest_positions).length, 0);
});
