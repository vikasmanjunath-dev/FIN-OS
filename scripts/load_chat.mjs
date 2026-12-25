// Load test of api/chat.js with the sign-in check and the model provider stubbed: it measures our own handler only.
// Usage: node scripts/load_chat.mjs [requests-per-second] [seconds]
import { pathToFileURL, fileURLToPath } from 'node:url';

const rps = Number(process.argv[2]) || 10, seconds = Number(process.argv[3]) || 60;
globalThis.fetch = async (url) => new Response(
  String(url).includes('/auth/v1/user') ? JSON.stringify({ id: 'u1' }) : 'data: {"choices":[]}\n\n', { status: 200 });
process.env.OPENROUTER_API_KEY = 'load-test-not-a-key';
const { default: handler } = await import(pathToFileURL(fileURLToPath(new URL('../api/chat.js', import.meta.url))).href);

const body = JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(2000) }] });
const times = [], codes = {};
async function one(i) {
  const req = new Request('https://x.test/api/chat', { method: 'POST', body, headers: {
    'content-type': 'application/json', authorization: 'Bearer a.b.c',
    'x-forwarded-for': `10.${(i >> 8) & 255}.${i & 255}.1` } });          // one address each: not testing the limiter
  const start = performance.now();
  const res = await handler(req);
  await res.text();
  times.push(performance.now() - start);
  codes[res.status] = (codes[res.status] || 0) + 1;
}

const total = rps * seconds, pending = [], began = performance.now();
for (let i = 0; i < total; i++) {
  await new Promise((r) => setTimeout(r, Math.max(0, began + (i * 1000) / rps - performance.now())));
  pending.push(one(i));
}
await Promise.all(pending);
times.sort((a, b) => a - b);
const at = (q) => times[Math.min(times.length - 1, Math.floor(q * times.length))].toFixed(2);
console.log(JSON.stringify({ requests: total, codes, p50_ms: at(0.5), p95_ms: at(0.95), max_ms: at(1) }));
process.exit(codes[200] === total ? 0 : 1);
