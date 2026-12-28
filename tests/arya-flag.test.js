'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const panel = fs.readFileSync(path.join(__dirname, '..', 'js/arya-sidebar-panel.js'), 'utf8');
const fn = panel.match(/ {2}function keepFlaggedReply\(text\) \{[\s\S]*?\n {2}\}\n/)[0];
const Feedback = require('../js/finos-feedback.js');

test('a flagged reply reaches the on-device log redacted', () => {
  const got = [];
  const window = { FinosFeedback: { Log: { add: (raw) => got.push(Feedback.sanitizeEvent(raw, new Date())) } } };
  vm.runInNewContext(fn + ';keepFlaggedReply("Write to me at a.person@example.com about it")', { window, location: { pathname: '/html/home.html' }, document: {} });
  assert.strictEqual(got[0].rating, 'down');
  assert.strictEqual(got[0].topic, 'arya');
  assert.ok(got[0].comment.startsWith('Reply flagged:'));
  assert.ok(!got[0].comment.includes('a.person@example.com'), got[0].comment);
});
test('without the log loaded it asks for the script instead of losing the flag', () => {
  const added = [];
  vm.runInNewContext(fn + ';keepFlaggedReply("x")', { window: {}, location: { pathname: '/html/home.html' }, document: { createElement: () => ({}), head: { appendChild: (t) => added.push(t) } } });
  assert.strictEqual(added[0].src, '/js/finos-feedback.js');
  assert.strictEqual(typeof added[0].onload, 'function');
});
