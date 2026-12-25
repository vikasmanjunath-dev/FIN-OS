import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
import { recordAction, noteVisit, actionRows, syncActions, KEY, isoWeek } from '../lib/actions.ts';
import { isSyncKey } from '../lib/trackerSync.ts';

const web = createRequire(import.meta.url)('../../js/finos-actions.js');

test('same ISO week as the website, and never tracker-synced', () => {
  for (const d of [new Date(2027, 0, 1), new Date(2027, 0, 4), new Date(2028, 11, 31)]) assert.strictEqual(isoWeek(d), web.isoWeek(d));
  assert.strictEqual(isSyncKey(KEY), false);
});

test('counts a first-session action and sends nothing without consent', async () => {
  await noteVisit(new Date(2027, 0, 4, 10, 0));
  await Promise.all([recordAction('goal', new Date(2027, 0, 4, 10, 5)), recordAction('budget', new Date(2027, 0, 4, 10, 6))]);
  assert.deepStrictEqual(await actionRows('u'), [{ user_id: 'u', iso_week: '2027-W01', platform: 'app', actions: 2, first_session: true }]);
  let calls = 0;
  assert.strictEqual(await syncActions({ from: () => ({ upsert: async () => { calls++; return {}; } }) }, 'u'), 0);
  assert.strictEqual(calls, 0);
});

test('with consent: sends once, skips unchanged, and a second account gets nothing of the first', async () => {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  await AsyncStorage.setItem('finos_consents', JSON.stringify({ actions: { granted: true, at: '', v: 1 } }));
  const sent: any[] = [];
  const client = { from: () => ({ upsert: async (rows: any[]) => { sent.push(rows); return {}; } }) };
  assert.strictEqual(await syncActions(client, 'a'), 1);
  assert.strictEqual(await syncActions(client, 'a'), 0);
  assert.strictEqual(await syncActions(client, 'b'), 0);
  assert.strictEqual(sent.length, 1);
  assert.deepStrictEqual(await actionRows('b'), []);
});

test('a damaged entry or a clock set back does not break or mislabel counting', async () => {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  await AsyncStorage.setItem(KEY, JSON.stringify({ born: Date.UTC(2027, 0, 10), weeks: { '2027-W01': null, junk: {} } }));
  await recordAction('goal', new Date(Date.UTC(2027, 0, 5, 12)));
  assert.deepStrictEqual(await actionRows('u'), [{ user_id: 'u', iso_week: '2027-W01', platform: 'app', actions: 1, first_session: false }]);
});
