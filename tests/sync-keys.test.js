'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { isSyncKey } = require('../js/finos-tracker-sync.js');

test('records travel between devices; device-only items do not', () => {
  for (const k of ['finos_lending', 'finos_saved_plans', 'finos_moves_done']) assert.strictEqual(isSyncKey(k), true, k);
  for (const k of ['finos_email_hint', 'finos_session_reels_web_missed', 'finos_actions', 'finos_hide']) {
    assert.strictEqual(isSyncKey(k), k === 'finos_hide', k);
  }
});
