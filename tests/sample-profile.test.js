'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/finos-sample.js');

const store = (seed = {}) => { const m = new Map(Object.entries(seed)); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };

test('sample loads only onto an empty signed-out device and removal keeps anything the person added or changed', () => {
  assert.strictEqual(S.load(store({ finos_age: '40' })), false);
  assert.strictEqual(S.load(store({ 'sb-x-auth-token': '1' })), false);
  const s = store({ theme: 'dark' });
  assert.strictEqual(S.load(s), true);
  s.setItem('finos_monthly_income', '99000');
  s.setItem('finos_transactions', JSON.stringify(JSON.parse(s.getItem('finos_transactions')).concat({ id: 'mine', amount: 5 })));
  assert.deepStrictEqual(S.remove(s), { removed: 5, kept: 1 });
  assert.deepStrictEqual([...s.m.keys()].sort(), ['finos_monthly_income', 'finos_transactions', 'theme']);
  assert.deepStrictEqual(JSON.parse(s.getItem('finos_transactions')), [{ id: 'mine', amount: 5 }]);
});
