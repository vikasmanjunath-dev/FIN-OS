'use strict';
/* Every page has a size limit: its HTML plus the local scripts and styles it names. tests/page_weight.json holds what each page
   weighed when recorded (KB); a page may grow 10% before this fails. Raise a limit on purpose with: UPDATE_WEIGHTS=1 node --test tests/page-weight.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const listed = path.join(__dirname, 'page_weight.json');
const NEW_PAGE_MAX_KB = 900;
const walk = (dir) => (fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith('.html') ? [`${dir}/${e.name}`] : [])) : []);
const pages = () => [...fs.readdirSync(root).filter((f) => f.endsWith('.html')), ...walk('html'), ...walk('calculators')];

function weigh(page) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const files = new Set([...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*rel=["']stylesheet["'][^>]*\shref|link(?=[^>]*rel=["']stylesheet)[^>]*\shref)=["']([^"'?#]+)/g)].map((m) => m[1]).filter((u) => !/^(https?:)?\/\//.test(u))
    .map((u) => (u.startsWith('/') ? path.join(root, u) : path.resolve(root, path.dirname(page), u))));
  let bytes = Buffer.byteLength(html);
  files.forEach((f) => { try { bytes += fs.statSync(f).size; } catch (_) { /* a missing file is caught by the link checks */ } });
  return Math.ceil(bytes / 1024);
}

test('no page has grown past its size limit', () => {
  const now = Object.fromEntries(pages().sort().map((p) => [p, weigh(p)]));
  if (process.env.UPDATE_WEIGHTS || !fs.existsSync(listed)) fs.writeFileSync(listed, `${JSON.stringify(now, null, 1)}\n`);
  const limits = JSON.parse(fs.readFileSync(listed, 'utf8'));
  const over = Object.entries(now).filter(([p, kb]) => kb > (limits[p] ? Math.ceil(limits[p] * 1.1) : NEW_PAGE_MAX_KB)).map(([p, kb]) => `${p}: ${kb} KB (limit ${limits[p] ? Math.ceil(limits[p] * 1.1) : NEW_PAGE_MAX_KB})`);
  assert.deepStrictEqual(over, []);
});
