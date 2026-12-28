'use strict';
const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/finos-data-report.js');

test('data report groups by category, leaves out secrets, caps long lists', () => {
  const out = R.report({ finos_budgets: '{"Food":5000}', finos_fd_portfolio: JSON.stringify(Array.from({ length: 60 }, (_, i) => ({ id: i }))), finos_api_key: 'sk-x', zz: 'hello' }, '2026-12-28');
  assert.match(out, /== Budget and spending ==\nfinos_budgets: Food: 5000/);
  assert.match(out, /finos_fd_portfolio \(60 entries\)[\s\S]*… 10 more/);
  assert.match(out, /== Other ==\nzz: hello/);
  assert.ok(!out.includes('sk-x'));
  assert.match(R.report({}, 'x'), /Nothing is saved\./);
});
