'use strict';
// Backlog 62: js/finos-facts.js owns the income bands. Any copy elsewhere must give the same figure (monthly, or x12 for a year).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { INCOME_MAP } = require('../js/finos-facts.js');

const root = path.join(__dirname, '..');
const files = ['js', 'html'].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => /\.(js|html)$/.test(f)).map((f) => d + '/' + f));

test('every copy of the income bands matches the shared one', () => {
  const wrong = [];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    for (const [band, monthly] of Object.entries(INCOME_MAP)) {
      const key = band.replace(/[.+]/g, '\\$&');
      for (const m of src.matchAll(new RegExp(`['"]${key}['"]\\s*:\\s*([0-9][0-9_]*)(\\s*\\*\\s*12)?(?![0-9_.])`, 'g'))) {
        const value = Number(m[1].replace(/_/g, ''));
        const ok = m[2] ? value === monthly : value === monthly || value === monthly * 12;
        if (!ok) wrong.push(`${rel} ${band} = ${m[1]}${m[2] || ''}`);
      }
    }
  }
  assert.deepStrictEqual(wrong, []);
});
