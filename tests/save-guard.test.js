'use strict';
// IDEA-047: a failed write of app data must tell the user, and the error must still reach the caller.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'pwa-init.js'), 'utf8');
const guard = source.slice(0, source.indexOf('})();') + 5);

function load() {
  const shown = [];
  const node = () => ({ style: {}, appendChild() {}, setAttribute() {}, addEventListener() {}, remove() {} });
  class Storage {
    setItem(k, v) { if (this.full) { const e = new Error('quota'); e.name = 'QuotaExceededError'; throw e; } this[`_${k}`] = v; }
  }
  const localStorage = new Storage();
  const window = { Storage, localStorage };
  const document = { createElement: node, head: { appendChild: (el) => shown.push(el) } };
  const location = { pathname: '/html/home.html' };
  vm.runInNewContext(guard, { window, document, localStorage, location });
  return { shown, localStorage, Storage };
}

test('a normal write is untouched', () => {
  const t = load();
  t.localStorage.setItem('finos_budget', '1');
  assert.strictEqual(t.localStorage._finos_budget, '1');
  assert.strictEqual(t.shown.length, 0);
});

test('a failed app write warns once and still throws', () => {
  const t = load();
  t.localStorage.full = true;
  assert.throws(() => t.localStorage.setItem('finos_budget', '1'), /quota/);
  assert.throws(() => t.localStorage.setItem('finos_goals', '1'), /quota/);
  assert.strictEqual(t.shown.length, 1);
  assert.strictEqual(t.shown[0].src, '/js/finos-save-warning.js');
});

test('probe keys and session storage stay quiet', () => {
  const t = load();
  t.localStorage.full = true;
  assert.throws(() => t.localStorage.setItem('__probe__', '1'));
  const session = new t.Storage();
  session.full = true;
  assert.throws(() => session.setItem('finos_x', '1'));
  assert.strictEqual(t.shown.length, 0);
});
