// Guards the accessibility and metadata fixes: focus rule, page basics.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pages = ['index.html', 'login.html', '404.html', ...fs.readdirSync(path.join(root, 'html')).filter((f) => f.endsWith('.html')).map((f) => 'html/' + f)]
  .filter((f) => { const s = read(f); return s.length >= 1500 && !/http-equiv=["']refresh/i.test(s.slice(0, 1500)); });

test('base.css keeps a focus ring that page styles cannot remove', () => {
  assert.match(read('css/base.css'), /:focus-visible[^{]*\{\s*outline:\s*2px solid[^;]*!important/);
});

for (const [name, re] of [
  ['lang', /<html[^>]*\slang=/], ['viewport', /name="viewport"/], ['title', /<title>[^<]+<\/title>/],
  ['description', /name=["']description/], ['og:title', /og:title/], ['theme-color', /name=["']theme-color/],
]) {
  test(`every page has ${name}`, () => {
    assert.deepStrictEqual(pages.filter((f) => !re.test(read(f))), []);
  });
}

test('no page blocks zoom', () => {
  assert.deepStrictEqual(pages.filter((f) => /user-scalable\s*=\s*no/.test(read(f))), []);
});

// <html class="intro"> is how the landing page starts its intro, so a bare .intro rule hides the document.
test('landing intro style does not hide the whole page', () => {
  assert.doesNotMatch(read('css/landing2.css'), /(^|[},])\s*\.intro\s*\{[^}]*display\s*:\s*none/m);
});

// A var() with no fallback and no definition anywhere silently drops the declaration.
test('stylesheets use no undefined custom properties', () => {
  const list = (dir, ext) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(ext)).map((f) => dir + '/' + f);
  const css = list('css', '.css');
  const defined = new Set();
  for (const f of [...css, ...list('js', '.js'), ...pages]) {
    for (const m of read(f).matchAll(/(--[\w-]{1,60})\s*:|setProperty\(\s*['"`](--[\w-]{1,60})/g)) defined.add(m[1] || m[2]);
  }
  const bad = css.flatMap((f) => [...read(f).matchAll(/var\(\s*(--[\w-]{1,60})\s*\)/g)].filter((m) => !defined.has(m[1])).map((m) => f + ' ' + m[1]));
  assert.deepStrictEqual([...new Set(bad)], []);
});

test('fields that can be negative keep a keyboard with a minus key', () => {
  const ids = ['tc-pnl', 'prop-app', 'ry-app', 'rent-inc', 'invest-ret', 'ry-eq', 'inReturn', 'impact-rate'];
  const bad = [];
  for (const f of pages) {
    for (const [tag] of read(f).matchAll(/<input\b[^>]*inputmode="(?:decimal|numeric)"[^>]*>/g)) {
      const id = (tag.match(/\bid="([^"]*)"/) || [])[1];
      if (ids.includes(id)) bad.push(f + ' #' + id);
    }
  }
  assert.deepStrictEqual(bad, []);
});

test('character set is declared within the first 1024 bytes', () => {
  assert.deepStrictEqual(pages.filter((f) => !/charset=/i.test(Buffer.from(read(f)).subarray(0, 1024).toString())), []);
});

test('the tap-target floor does not change the display of flex navigation links', () => {
  assert.ok(!/a\.nav-item\.hover\\:text-white\s*\{[^}]*display/.test(read('css/base.css')));
});

test('narrowed transitions still animate visibility, so closing panels fade out', () => {
  const bad = fs.readdirSync(path.join(root, 'css')).filter((f) => f.endsWith('.css'))
    .filter((f) => (read('css/' + f).match(/transition-property: color, background-color[^;]*;/g) || []).some((l) => !l.includes('visibility')));
  assert.deepStrictEqual(bad, []);
});

test('pages that hold content back until it is filled also release it', () => {
  const bad = pages.filter((f) => /body:not\(\[data-filled\]\)/.test(read(f)) && !(/setAttribute\('data-filled'/.test(read(f)) && /finos-reveal 0s 2s forwards/.test(read(f))));
  assert.deepStrictEqual(bad, []);
});

test('every page links a browser icon that exists', () => {
  const bad = pages.filter((f) => !/http-equiv="refresh"/.test(read(f)) && !/rel=["'](shortcut )?icon["']/.test(read(f)));
  assert.deepStrictEqual(bad, []);
  assert.ok(fs.existsSync(path.join(root, 'assets/icons/icon-192.svg')));
});
