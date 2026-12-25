const test = require('node:test');
const assert = require('node:assert');

const mem = {};
globalThis.localStorage = {
  getItem: (k) => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
};
const A = require('../js/finos-actions.js');
const reset = () => Object.keys(mem).forEach((k) => delete mem[k]);
const client = (session, calls) => ({
  auth: { getSession: async () => ({ data: { session } }) },
  from: (t) => ({ upsert: async (body) => { calls.push([t, body]); return { error: null }; } }),
});

test('ISO week boundaries', () => {
  assert.strictEqual(A.isoWeek(new Date(2027, 0, 1)), '2026-W53');
  assert.strictEqual(A.isoWeek(new Date(2027, 0, 4)), '2027-W01');
});

test('counts known types only and stores no content', () => {
  reset();
  assert.strictEqual(A.record('salary 90000'), false);
  A.record('goal', new Date(2027, 0, 4));
  A.record('budget', new Date(2027, 0, 5));
  assert.deepStrictEqual(JSON.parse(mem.finos_actions).weeks, { '2027-W01': { n: 2, first: true } });
});

test('corrupt storage is replaced', () => {
  reset();
  mem.finos_actions = '{bad';
  assert.strictEqual(A.record('plan'), true);
});

test('sends nothing without consent or session', async () => {
  reset(); A.record('goal');
  const calls = [];
  assert.strictEqual((await A.sync(client({ user: { id: 'u' } }, calls), false)).reason, 'no-consent');
  assert.strictEqual((await A.sync(client(null, calls), true)).reason, 'signed-out');
  assert.strictEqual(calls.length, 0);
});

test('upserts weekly rows when consented and signed in', async () => {
  reset(); A.record('goal', new Date(2027, 0, 4));
  const calls = [];
  assert.strictEqual((await A.sync(client({ user: { id: 'u' } }, calls), true)).sent, 1);
  assert.deepStrictEqual(calls[0], ['usage_weekly', [{ user_id: 'u', iso_week: '2027-W01', platform: 'web', actions: 1, first_session: true }]]);
});

test('a visit with no action still makes a row, so activation has a denominator', () => {
  reset(); A.visit(new Date(2027, 0, 4, 10, 0));
  assert.deepStrictEqual(A.rows('u'), [{ user_id: 'u', iso_week: '2027-W01', platform: 'web', actions: 0, first_session: false }]);
});

test('only an action within 30 minutes of the first visit is a first-session action', () => {
  reset(); A.visit(new Date(2027, 0, 4, 10, 0)); A.record('goal', new Date(2027, 0, 4, 11, 0));
  assert.strictEqual(A.rows('u')[0].first_session, false);
  reset(); A.visit(new Date(2027, 0, 4, 10, 0)); A.record('goal', new Date(2027, 0, 4, 10, 20));
  assert.strictEqual(A.rows('u')[0].first_session, true);
});

test('consent wording version matches the privacy registry', () => {
  assert.strictEqual(A.CONSENT_VERSION, require('../js/finos-privacy.js').VERSION);
});

test('consent needs a recorded yes at the current version', () => {
  reset();
  for (const bad of ['{bad', '{}', '{"actions":{"granted":true,"v":0}}', '{"actions":{"granted":"yes","v":1}}']) {
    mem.finos_consents = bad;
    assert.strictEqual(A.consented(), false, bad);
  }
  mem.finos_consents = '{"actions":{"granted":true,"v":1}}';
  assert.strictEqual(A.consented(), true);
});

test('a second account on the same browser never receives the first one\'s counts', async () => {
  reset(); A.record('goal', new Date(2027, 0, 4));
  const calls = [];
  await A.sync(client({ user: { id: 'a' } }, calls), true);
  assert.strictEqual((await A.sync(client({ user: { id: 'b' } }, calls), true)).reason, 'new-account');
  assert.strictEqual(calls.length, 1);
  assert.deepStrictEqual(A.rows('b'), []);
});

test('unchanged counts are not sent twice', async () => {
  reset(); A.record('budget', new Date(2027, 1, 1));
  const calls = [];
  await A.sync(client({ user: { id: 'z' } }, calls), true);
  assert.strictEqual((await A.sync(client({ user: { id: 'z' } }, calls), true)).sent, 0);
  assert.strictEqual(calls.length, 1);
});

test('a damaged entry or a clock set back does not break or mislabel counting', () => {
  const store = { finos_actions: JSON.stringify({ born: Date.UTC(2027, 0, 10), weeks: { '2027-W01': null, '2027-W02': 7, junk: {} } }) };
  const before = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  try {
    const A = require('../js/finos-actions.js');
    assert.strictEqual(A.record('goal', new Date(Date.UTC(2027, 0, 5, 12))), true);      // earlier than "born"
    assert.deepStrictEqual(A.rows('u'), [{ user_id: 'u', iso_week: '2027-W01', platform: 'web', actions: 1, first_session: false }]);
  } finally { globalThis.localStorage = before; }
});
