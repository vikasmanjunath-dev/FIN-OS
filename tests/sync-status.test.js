'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/finos-sync-status.js');

test('sync status words the age and restores the newest replaced version once', () => {
  const now = 1e12;
  assert.deepStrictEqual([0, now - 30e3, now - 60e3, now - 2 * 3600e3, now - 3 * 864e5].map((t) => S.ago(t, now)), ['never on this device', 'just now', '1 minute ago', '2 hours ago', '3 days ago']);
  const mem = new Map([['finos_goals', 'cloud'], ['finos_tracker_sync_meta', JSON.stringify({ conflicts: [{ key: 'finos_goals', kind: 'cloud-won', lost: 'old' }, { key: 'x', kind: 'merged' }, { key: 'finos_goals', kind: 'cloud-won', lost: 'mine' }] })]]);
  const store = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  assert.strictEqual(S.restore(store, 'finos_goals'), true);
  assert.strictEqual(mem.get('finos_goals'), 'mine');
  assert.strictEqual(S.restore(store, 'finos_goals'), false);
});
