'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('offline page lists the cached pages of this site only', async () => {
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const html = vm.runInNewContext(sw.match(/const OFFLINE_HTML\s*=\s*(`[\s\S]*?`);/)[1]);
  const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const links = [];
  const el = () => ({ style: {}, appendChild(c) { if (c.a) links.push(c.a); }, set textContent(v) { this.text = v; } });
  const list = { children: links, appendChild: (li) => links.push(li.a) };
  const box = { querySelector: () => list, hidden: true };
  const cached = ['https://x.test/html/fd-tracker.html', 'https://x.test/js/ui.js', 'https://other.test/a.html'];
  await vm.runInNewContext(code, {
    URL,
    location: { origin: 'https://x.test' },
    caches: { keys: async () => ['c'], open: async () => ({ keys: async () => cached.map((url) => ({ url })) }) },
    document: { getElementById: () => box, createElement: (t) => (t === 'li' ? { appendChild(a) { this.a = a; } } : el()) },
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.deepStrictEqual(links.map((a) => [a.href, a.text]), [['/html/fd-tracker.html', 'fd tracker']]);
  assert.strictEqual(box.hidden, false);
});
