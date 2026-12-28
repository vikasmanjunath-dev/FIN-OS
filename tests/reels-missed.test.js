'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { clean, judge, due } = require('../js/reels-missed.js');

test('a miss returns the next day and needs two right days to clear', () => {
  let m = judge({}, 'a', false, '2026-01-01');
  assert.deepStrictEqual(due(m, '2026-01-01'), []);
  assert.deepStrictEqual(due(m, '2026-01-02'), ['a']);
  m = judge(m, 'a', true, '2026-01-02');
  m = judge(m, 'a', true, '2026-01-02');
  assert.strictEqual(m.a.right, 1, 'twice on one day counts once');
  m = judge(m, 'a', true, '2026-01-03');
  assert.deepStrictEqual(m, {});
});
test('a right answer to a question never missed records nothing; damaged storage is ignored', () => {
  assert.deepStrictEqual(judge({}, 'a', true, '2026-01-01'), {});
  for (const bad of [null, [], 'x', { a: null }, { a: { day: 'soon', right: 0 } }, { a: { day: '2026-01-01', right: 9 } }]) assert.deepStrictEqual(clean(bad), {});
});
