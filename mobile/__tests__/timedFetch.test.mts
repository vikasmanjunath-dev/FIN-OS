import test from 'node:test';
import assert from 'node:assert/strict';
import { timedFetch } from '../lib/timedFetch.ts';

const hang: typeof fetch = (_u, init) => new Promise((_ok, no) => init!.signal!.addEventListener('abort', () => no(new Error('aborted'))));

test('a request that never answers is aborted after the limit', async () => {
  await assert.rejects(timedFetch(20, hang)('https://x.test'), /aborted/);
});
test("the caller's own cancel still works", async () => {
  const c = new AbortController();
  const p = timedFetch(5000, hang)('https://x.test', { signal: c.signal });
  c.abort();
  await assert.rejects(p, /aborted/);
});
test('a quick answer passes through', async () => {
  const ok: typeof fetch = async () => new Response('yes');
  assert.equal(await (await timedFetch(1000, ok)('https://x.test')).text(), 'yes');
});
