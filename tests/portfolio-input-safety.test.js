'use strict';
// T-242: text read from an uploaded holdings file cannot carry markup into the Portfolio Analyser.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

for (const v of ['v9', 'v10']) {
  test(`${v}: file strings lose < > and double quotes, names stay readable`, () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'Porfolio Analyser', `portfolio-analyser-${v}.html`), 'utf8');
    const src = html.match(/function safeStr\(row, colIdx, fallback=''\) \{[\s\S]*?\n {2}\}/)[0];
    const safeStr = new Function(`${src}; return safeStr;`)();
    assert.strictEqual(safeStr(['<img src=x onerror="go()">'], 0), 'img src=x onerror=go()');
    assert.strictEqual(safeStr(["Dr. Reddy's M&M"], 0), "Dr. Reddy's M&M");
    assert.strictEqual(safeStr([], 0, 'Unknown'), 'Unknown');
  });
}
