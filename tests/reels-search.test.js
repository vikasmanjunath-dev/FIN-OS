'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { search } = require('../js/reels-search.js');

const reels = [
  { id: 'a', title: ['Emergency fund first', 'पहले आपात निधि'], scenes: [{ say: ['Keep six months aside', 'छह महीने'] }] },
  { id: 'b', title: ['Credit card trap', 'क्रेडिट कार्ड'], scenes: [{ say: ['The minimum due grows your emergency', 'x'] }] },
];
test('title matches come before caption matches, in either language', () => {
  assert.deepStrictEqual(search(reels, 'EMERGENCY').map((r) => r.id), ['a', 'b']);
  assert.deepStrictEqual(search(reels, 'छह महीने').map((r) => r.id), ['a']);
});
test('every word must match; short or empty queries return nothing', () => {
  assert.deepStrictEqual(search(reels, 'card emergency').map((r) => r.id), ['b']);
  for (const q of ['', ' ', 'e', 'zzz', null]) assert.deepStrictEqual(search(reels, q), []);
  assert.deepStrictEqual(search(null, 'card'), []);
});
