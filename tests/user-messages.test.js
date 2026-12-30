'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

// A visitor cannot run a server: on-screen text must not tell them to start one.
const ASKS = /(start|run|install)[^'"`<]{0,25}(ollama|app\.py|uvicorn)|ollama (serve|run|pull|start)|start the service on port/i;
const SKIP = ['js/i18n/hi.js', 'js/calc-explainer.js']; // translations; hint already shown only on the owner's computer

test('pages never tell the visitor to start a server', () => {
  const root = path.join(__dirname, '..');
  const bad = [];
  for (const dir of ['html', 'js']) {
    for (const name of fs.readdirSync(path.join(root, dir), { recursive: true })) {
      const f = `${dir}/${name}`;
      if (!/\.(html|js)$/.test(f) || SKIP.includes(f)) continue;
      fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((l, i) => {
        if (!/^\s*(\/\/|\*|\/\*|<!--)/.test(l) && ASKS.test(l)) bad.push(`${f}:${i + 1} ${l.match(ASKS)[0]}`);
      });
    }
  }
  assert.deepStrictEqual(bad, []);
});
