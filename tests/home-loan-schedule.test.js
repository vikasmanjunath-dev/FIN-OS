'use strict';
// The home loan schedule must end at exactly zero: a rounded EMI left a residue that showed as an extra month (saved months -1).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-home-loan.js'), 'utf8');
const grab = (name) => new RegExp(`function ${name}\\([\\s\\S]*?\\n  }\\n`).exec(src)[0];
const names = [...src.matchAll(/^ {2}function (\w+)\(principal, annualRate, tenureYears/gm)].map((m) => m[1]);
const api = new Function(`${names.map(grab).join('')} return { ${names.join(', ')} };`)();

test('the schedule repays the whole loan, and no prepayment saves no months', () => {
  const prepay = names.find((n) => n !== '_emi' && n !== '_amortise');
  for (let p = 100000; p <= 30000000; p = Math.round(p * 1.37)) {
    for (const rate of [0, 6.5, 8.5, 9.75, 12]) {
      for (const years of [1, 5, 20, 30]) {
        const s = api._amortise(p, rate, years);
        assert.strictEqual(s.yearly.at(-1).balance, 0, `balance ${p} ${rate}% ${years}y`);
        assert.ok(Math.abs(s.totalPrincipal - p) <= 1, `principal ${p} ${rate}% ${years}y`);
        const r = api[prepay](p, rate, years, 0, 1);
        assert.strictEqual(r.savedMonths, 0, `saved ${p} ${rate}% ${years}y`);
      }
    }
  }
});
