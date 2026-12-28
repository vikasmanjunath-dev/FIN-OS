'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-gold-tracker.js'), 'utf8');
const priceAge = new Function(`${/function priceAge\([\s\S]*?\n  }\n/.exec(src)[0]} return priceAge;`)();

test('gold price age: fresh, over a week, never dated', () => {
  const now = Date.UTC(2026, 11, 27), day = 86400000;
  assert.strictEqual(priceAge(now - 7 * day, now).stale, false);
  assert.match(priceAge(now - 8 * day, now).text, /8 days old/);
  assert.strictEqual(priceAge(0, now).stale, true);
});
