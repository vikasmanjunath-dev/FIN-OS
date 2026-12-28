'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parse } = require('../js/finos-amount.js');

test('Indian and short forms', () => {
  for (const [text, want] of [['500000', 500000], ['5,00,000', 500000], ['500,000', 500000], ['5L', 500000], ['5 lakh', 500000], ['1.2cr', 12000000],
    ['1.2 Cr', 12000000], ['50k', 50000], ['₹ 75,000', 75000], ['Rs. 10', 10], ['.5L', 50000], ['0', 0]]) assert.strictEqual(parse(text), want, text);
});

test('anything ambiguous is refused, never guessed', () => {
  for (const text of ['', '  ', 'abc', '1,5', '5,0000', '5m', '5lcr', '-5', '1.2.3', 'L', '5e3', null, undefined]) assert.strictEqual(parse(text), null, String(text));
});
test('pages that accept shorthand also parse it where they save', () => {
  const fs = require('node:fs'), path = require('node:path');
  for (const file of ['html/insurance-hub.html', 'js/finos-fd-tracker.js', 'html/lent.html']) {
    assert.match(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), /FinosAmount(\)| \? FinosAmount|\.parse)/, file);
  }
});
