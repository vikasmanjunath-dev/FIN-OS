'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-goal-optimizer.js'), 'utf8');
const status = new Function(`${/function _goalStatus\([\s\S]*?\n  }\n/.exec(src)[0]} return _goalStatus;`)();

test('goal badge: no target, funded, past date, nothing recorded, on track, behind', () => {
  const run = (g, target, funded, months, need) => status(g, target, target * 1.1, funded, months, need).text;
  assert.strictEqual(run({}, 0, 0, 12, 0), 'No target amount set');
  assert.strictEqual(run({}, 100, 200, 0, 0), 'Funded');
  assert.strictEqual(run({ sip: 999 }, 100000, 0, 0, 100000), 'Date has passed');
  assert.strictEqual(run({}, 100000, 0, 12, 9000), 'No monthly amount recorded');
  assert.strictEqual(run({ sip: 9000 }, 100000, 0, 12, 9000), 'On track');
  assert.strictEqual(run({ monthly_sip: '5000' }, 100000, 0, 12, 9000.4), 'Behind by ₹4,001 a month');
});
