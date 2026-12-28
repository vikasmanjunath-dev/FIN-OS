'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const panel = fs.readFileSync(path.join(__dirname, '..', 'js/arya-sidebar-panel.js'), 'utf8');
const chatAsText = vm.runInNewContext('(' + panel.match(/ {2}function chatAsText\(history\) \{[\s\S]*?\n {2}\}\n/)[0] + ')');

test('turns are labelled and empty ones skipped', () => {
  assert.strictEqual(chatAsText([{ role: 'user', text: ' hi ' }, { role: 'arya', text: '' }, null, { role: 'arya', text: 'hello' }]), 'You: hi\n\nArya: hello');
  assert.strictEqual(chatAsText('x'), '');
});
