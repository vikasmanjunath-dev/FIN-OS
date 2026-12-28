'use strict';
const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/finos-feedback.js');

test('report carries error notes only when there are any, with digits and addresses removed', () => {
  assert.ok(!('errors' in F.buildReport({ now: new Date(), errors: [] })));
  const [e] = F.buildReport({ now: new Date(), errors: [{ day: '2026-12-28', page: '/html/tax.html', message: 'bad value 125000 for me@x.com' }, { day: 'x', message: 'y' }] }).errors;
  assert.strictEqual(e.page, 'html/tax.html');
  assert.ok(!/\d|@/.test(e.message), e.message);
});
