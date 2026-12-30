const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-vault-boot.js'), 'utf8');
const guard = src.slice(src.lastIndexOf('(function () {'));

function load(hostname, active, saved = null) {
  const calls = [];
  const data = saved ? { finos_local_ai: saved } : {};
  class Socket { constructor(url) { calls.push(url); } }
  const window = {
    location: { hostname }, navigator: { userActivation: { hasBeenActive: active } },
    localStorage: { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } },
    fetch: (url) => { calls.push(url); return Promise.resolve({ ok: true }); }, WebSocket: Socket,
  };
  vm.runInNewContext(guard, { window, Promise, TypeError, Error, String });
  return { window, calls, data };
}

test('public site, untouched page: local services are not contacted, everything else is', async () => {
  const { window, calls } = load('finos.example', false);
  await assert.rejects(window.fetch('http://127.0.0.1:11434/api/tags'));
  assert.throws(() => new window.WebSocket('wss://localhost:8765'));
  await window.fetch('https://example.org/x');
  new window.WebSocket('wss://db.example.org');
  assert.deepStrictEqual(calls, ['https://example.org/x', 'wss://db.example.org']);
});

test('public site: allowed after a click, or once it has answered before; own computer is untouched', async () => {
  const used = load('finos.example', true);
  await used.window.fetch('http://localhost:11434/api/tags');
  assert.strictEqual(used.data.finos_local_ai, '1');
  const known = load('finos.example', false, '1');
  await known.window.fetch('http://127.0.0.1:11434/api/tags');
  assert.strictEqual(known.calls.length, 1);
  const own = load('localhost', false);
  assert.strictEqual(own.window.__finosLocalGuard, undefined);
});
