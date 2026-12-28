// The voice widget obeys a message only from its own iframe, and navigates only within this site.
// Runs the real listener from js/finos-widget.js against a stand-in window.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-widget.js'), 'utf8');
const start = src.indexOf("  window.addEventListener('message'");
const listenerSource = src.slice(start, src.indexOf('\n  });\n', start) + 6);

function load() {
  const frameWindow = {};
  const state = { asked: 0, closed: 0 };
  let handler;
  const win = { addEventListener: (_, fn) => { handler = fn; }, location: { origin: 'https://fin.test', href: 'https://fin.test/html/home.html' } };
  const doc = { getElementById: (id) => (id === 'finos-iframe' ? { contentWindow: frameWindow } : null) };
  new Function('window', 'document', 'sendContextToIframe', 'closeWidget', 'setTimeout', 'URL', listenerSource)(
    win, doc, () => { state.asked += 1; }, () => { state.closed += 1; }, (fn) => fn(), URL);
  const send = (data, over = {}) => handler({ data, source: frameWindow, origin: 'https://fin.test', ...over });
  return { send, state, win };
}

const nav = (url) => ({ type: 'finos_navigate', url });

test('another window or origin is ignored', () => {
  const { send, state, win } = load();
  for (const over of [{ source: {} }, { origin: 'https://evil.test' }]) {
    send(nav('/html/goals.html'), over);
    send({ type: 'finos_request_context' }, over);
  }
  assert.deepStrictEqual(state, { asked: 0, closed: 0 });
  assert.strictEqual(win.location.href, 'https://fin.test/html/home.html');
});

test('even the voice frame cannot run script or leave the site', () => {
  const { send, state, win } = load();
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'https://evil.test/x', '//evil.test/x']) send(nav(bad));
  assert.strictEqual(state.closed, 0);
  assert.strictEqual(win.location.href, 'https://fin.test/html/home.html');
});

test('the voice frame can open a page on this site and ask for context', () => {
  const { send, state, win } = load();
  send({ type: 'finos_request_context' });
  send(nav('goals.html'));
  assert.strictEqual(state.asked, 1);
  assert.strictEqual(win.location.href, 'https://fin.test/html/goals.html');
});

test('Zerodha token is taken only from the login popup we opened, speaking from the arya-ai server', async () => {
  const stored = {}, popup = {};
  let handler;
  const noop = () => {};
  const window = { location: { href: 'https://fin.test/html/portfolio.html', origin: 'https://fin.test' }, open: () => popup,
    addEventListener: (_, fn) => { handler = fn; }, removeEventListener: noop };
  const ctx = { window, URL, console, setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop,
    AbortSignal: { timeout: noop }, fetch: async () => ({ ok: true, json: async () => ({ configured: true, login_url: 'https://kite.zerodha.test' }) }),
    localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v); }, removeItem: (k) => { delete stored[k]; } },
    document: { getElementById: () => null, createElement: () => ({ style: {}, remove: noop, classList: { add: noop, remove: noop } }),
      body: { appendChild: noop }, addEventListener: noop } };
  const vm = require('node:vm');
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-kite.js'), 'utf8'), ctx);
  await (window.FinosKite || ctx.FinosKite).connect();
  const token = () => Object.values(stored).includes('tok-123');
  const data = { type: 'kite_auth_success', access_token: 'tok-123' };
  handler({ data, source: {}, origin: 'http://localhost:7475' });
  handler({ data, source: popup, origin: 'https://evil.test' });
  assert.strictEqual(token(), false);
  handler({ data, source: popup, origin: 'http://127.0.0.1:7475' });
  assert.strictEqual(token(), true);
});

test('alert links: only this site, never script', () => {
  const alerts = fs.readFileSync(path.join(__dirname, '..', 'js', 'finos-alerts.js'), 'utf8');
  const cut = (name) => { const i = alerts.indexOf(`  function ${name}(`); return alerts.slice(i, alerts.indexOf('\n  }\n', i) + 4); };
  const window = { location: { href: 'https://fin.test/html/home.html', origin: 'https://fin.test' } };
  const { safeLink, escHtml } = new Function('window', 'URL', `${cut('escHtml')}${cut('safeLink')} return { safeLink, escHtml };`)(window, URL);
  assert.strictEqual(safeLink('/html/dashboard.html'), 'https://fin.test/html/dashboard.html');
  for (const bad of ['javascript:alert(1)', 'https://evil.test/', '//evil.test', 'data:text/html,x', '', undefined]) assert.strictEqual(safeLink(bad), '');
  assert.ok(!/["'<>]/.test(escHtml(`"><img src=x onerror='1'>`)));
});

test('voice journal history shows imported statement text as text', () => {
  const cut = (name) => { const i = src.indexOf(`  function ${name}(`); return src.slice(i, src.indexOf('\n  }\n', i) + 4); };
  const el = {};
  const txns = [{ source: 'voice_journal', type: 'expense', amount: 5, date: '2027-01-02', category: '<img src=x onerror=1>', description: '"><script>x</script>' }];
  new Function('document', 'localStorage', '_qlINR', `${cut('_qlEsc')}${cut('_qlRenderHistory')} _qlRenderHistory();`)(
    { getElementById: () => el }, { getItem: () => JSON.stringify(txns) }, (n) => `₹${n}`);
  assert.ok(el.innerHTML.includes('&#60;img'));
  assert.ok(!/<img|<script/.test(el.innerHTML));
});
