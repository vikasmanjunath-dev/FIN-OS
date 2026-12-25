// Goal and category names are typed by the user; nudge cards must not render them as HTML.
const test = require('node:test');
const assert = require('node:assert');
const src = require('node:fs').readFileSync(`${__dirname}/../js/finos-personalization.js`, 'utf8');

test('nudge title and body are escaped before innerHTML', () => {
  assert.ok(src.includes('${_esc(n.title)}</div>'));
  assert.ok(src.includes('${_esc(n.body)}</div>'));
});

test('_esc neutralises markup', () => {
  const esc = eval(`(${src.match(/function _esc\(str\) \{[\s\S]*?\n  \}/)[0]})`);
  assert.strictEqual(esc('<img src=x onerror=1>'), '&lt;img src=x onerror=1&gt;');
});
