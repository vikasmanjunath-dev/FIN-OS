// When the chart library cannot load, calculators still run: js/finos-a11y.js stands in an object that draws nothing.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-a11y.js'), 'utf8');
const block = src.slice(src.indexOf('(function (w, d) {'), src.indexOf("typeof document !== 'undefined' ? document : null);") + 52);

function run({ readyState = 'loading', hasTag = true, existing } = {}) {
  const notes = [];
  const box = { querySelector: () => notes[0] || null, appendChild: (n) => notes.push(n) };
  const w = existing ? { Chart: existing } : {};
  const d = { readyState, querySelector: () => (hasTag ? {} : null), createElement: () => ({}) };
  new Function('window', 'document', block)(w, d);
  return { w, notes, canvas: { parentNode: box } };
}

test('stands in when a plain chart tag failed, and survives what calculators do with it', () => {
  const { w, notes, canvas } = run();
  w.Chart.defaults.font.family = 'x';
  w.Chart.register({});
  const chart = new w.Chart(canvas, { data: { datasets: [{ data: [] }] }, options: { scales: {} } });
  chart.data.datasets[0].data = [1, 2];
  chart.update(); chart.destroy();
  new w.Chart({ canvas }, {});
  assert.strictEqual(notes.length, 1);
});

test('stays out of the way otherwise', () => {
  const real = function () {};
  assert.strictEqual(run({ existing: real }).w.Chart, real);
  assert.strictEqual(run({ hasTag: false }).w.Chart, undefined);
  assert.strictEqual(run({ readyState: 'interactive' }).w.Chart, undefined);
});
