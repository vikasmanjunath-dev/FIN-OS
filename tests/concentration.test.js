'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const win = {};
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-portfolio-analytics.js'), 'utf8'))(win);
const run = win.PortfolioAnalytics.concentration;

test('concentration: over a quarter in one name or sector is flagged; index funds and unknown sectors are not', () => {
  const h = (symbol, value, sector) => ({ symbol, value, sector });
  assert.deepStrictEqual(run([h('TCS', 30, 'IT'), h('INFY', 20, 'IT'), h('NIFTYBEES', 50, 'Index ETF')]),
    [{ kind: 'sector', name: 'IT', pct: 50 }, { kind: 'holding', name: 'TCS', pct: 30 }]);
  assert.deepStrictEqual(run([h('A', 25, 'Diversified'), h('B', 25, 'Diversified'), h('C', 25, 'Diversified'), h('D', 25, 'Diversified')]), []);
  assert.deepStrictEqual(run([]), []);
});
