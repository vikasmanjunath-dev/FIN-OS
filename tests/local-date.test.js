// "Today" must be the person's own calendar day: in India a UTC date is yesterday until 5:30 in the morning.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]);

test('no script or page takes today\'s date from UTC', () => {
  const bad = ['js', 'html', 'calculators', 'mobile/app', 'mobile/lib', 'mobile/components'].flatMap(walk)
    .filter((f) => /\.(js|html|ts|tsx)$/.test(f) && !f.startsWith('js/sml/') && !(fs.lstatSync(path.join(root, f)).flags & 0x40000000))
    .filter((f) => /new Date\(\)\.toISOString\(\)\.(slice\(0,\s*(10|7)\)|split\(['"]T['"]\))/.test(fs.readFileSync(path.join(root, f), 'utf8')));
  assert.deepStrictEqual(bad, []);
});
