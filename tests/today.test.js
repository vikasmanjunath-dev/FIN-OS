'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('../js/finos-today.js');

test('today: at most three, soonest first, one place kept for the score move, odd links replaced', () => {
  const r = (title, daysAway, type = 'sip') => ({ title, daysAway, type, sub: 'x' });
  const top = { top: { title: 'Build emergency money', gain: 6, href: 'javascript:alert(1)' } };
  assert.deepStrictEqual(T.pick([r('C', 3), r('A', 0), r('B', 1)], top).map((i) => [i.title, i.note]), [['A', 'Due today'], ['B', 'Due tomorrow'], ['Build emergency money', 'Could add 6 points to your Money Score']]);
  assert.strictEqual(T.pick([], top)[0].href, 'money-score.html');
  assert.strictEqual(T.pick([r('A', 0), r('B', 1), r('C', 3), r('D', 4)], null).length, 3);
  assert.deepStrictEqual(T.pick(null, { top: null }), []);
});
