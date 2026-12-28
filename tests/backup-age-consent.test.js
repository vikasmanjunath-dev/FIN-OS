'use strict';
const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/finos-reminders.js');

test('backup reminder: only after a first backup older than 60 days, keyed by month', () => {
  assert.deepStrictEqual(R.backupEvents(null, '2026-12-27'), []);
  assert.deepStrictEqual(R.backupEvents('2026-11-01', '2026-12-27'), []);
  const [e] = R.backupEvents('2026-10-01', '2026-12-27');
  assert.strictEqual(e.key, 'backup|2026-12');
  assert.strictEqual(e.sub, 'Your last backup was 87 days ago.');
});

test('consent history keeps each change, newest first', () => {
  const mem = new Map();
  global.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const P = require('../js/finos-privacy.js');
  const id = P.PURPOSES[0].id;
  P.consent.set(id, true); P.consent.set(id, false);
  assert.deepStrictEqual(P.consent.history().map((r) => r.granted), [false, true]);
  assert.strictEqual(P.consent.get(id), false);
  delete global.localStorage;
});
