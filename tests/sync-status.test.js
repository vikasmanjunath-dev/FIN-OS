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

test('keep cloud copy: forgets only that replaced version and leaves the data alone', () => {
  const S2 = require('../js/finos-sync-status.js');
  const data = { finos_tracker_sync_meta: JSON.stringify({ lastSyncAt: 1, conflicts: [{ key: 'finos_goals', kind: 'cloud-won', lost: '[1]' }, { key: 'finos_fd', kind: 'cloud-won', lost: '[2]' }] }), finos_goals: '[9]' };
  const store = { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; } };
  S2.dismiss(store, 'finos_goals');
  assert.deepStrictEqual(S2.replaced(JSON.parse(data.finos_tracker_sync_meta)).map((c) => c.key), ['finos_fd']);
  assert.strictEqual(data.finos_goals, '[9]');
});
