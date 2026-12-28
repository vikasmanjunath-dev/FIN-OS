'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { mask } = require('../js/finos-email-hint.js');

test('only the first letter and the domain are kept', () => {
  assert.strictEqual(mask(' asha.k@example.com '), 'a•••@example.com');
  assert.strictEqual(mask('x@y.in'), 'x•••@y.in');
});
test('anything that is not an address is never stored', () => {
  for (const bad of ['', 'asha', 'a@b', 'a b@c.com', null, undefined]) assert.strictEqual(mask(bad), '', String(bad));
});
