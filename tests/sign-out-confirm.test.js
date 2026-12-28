'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'js/settings.js'), 'utf8');
const fn = src.match(/window\.doSignOut = async function \(\) \{[\s\S]*?\n\};/)[0];

async function run(answer) {
  let calls = 0;
  const window = { confirm: () => answer, location: {} };
  const ctx = { window, supaClient: { auth: { signOut: async () => { calls++; return {}; } } }, currentUser: {}, toast() {},
    document: { getElementById: () => null }, sessionStorage: { removeItem() {} }, setTimeout() {} };
  vm.runInNewContext(fn, ctx);
  await window.doSignOut();
  return calls;
}
test('nothing is signed out until the person confirms', async () => {
  assert.strictEqual(await run(false), 0);
  assert.strictEqual(await run(true), 1);
});
