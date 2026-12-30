// A date key must be the user's calendar day. toISOString() is UTC: in India it gives yesterday until 05:30, and always for local midnight.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('no web script cuts a calendar date out of a UTC timestamp', () => {
  const root = path.join(__dirname, '..');
  const bad = [];
  for (const dir of ['js', 'js/sml', 'TradeJournal', 'html']) {
    for (const name of fs.readdirSync(path.join(root, dir))) {
      const file = path.join(root, dir, name);
      if (!/\.(js|html)$/.test(name) || fs.statSync(file).blocks === 0) continue;
      fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        if (/toISOString\(\)\s*\.\s*(split\(['"]T['"]\)\[0\]|(slice|substring|substr)\(0,\s*(10|7)\))/.test(line) && !line.includes('getTimezoneOffset')) bad.push(`${dir}/${name}:${i + 1}`);
      });
    }
  }
  assert.deepStrictEqual(bad, []);
});
