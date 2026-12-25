'use strict';
// T-230: after a deploy (new cache name), activating the new service worker deletes every older cache and keeps its own.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('activate deletes old caches only, then takes over open pages', async () => {
  const handlers = {}, deleted = [];
  let claimed = false;
  const context = {
    console: { log() {}, warn() {} },
    URL,
    __CACHE_VERSION__: 'finos-new',
    self: { registration: { scope: 'https://x.test/' }, addEventListener: (n, f) => { handlers[n] = f; }, clients: { claim: async () => { claimed = true; } }, location: { origin: 'https://x.test' } },
    caches: { keys: async () => ['finos-old-1', 'finos-new', 'finos-old-2'], delete: async (n) => { deleted.push(n); return true; } },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8'), context);
  let done;
  handlers.activate({ waitUntil: (p) => { done = p; } });
  await done;
  assert.deepStrictEqual([...deleted].sort(), ['finos-old-1', 'finos-old-2']);
  assert.ok(claimed);
});
