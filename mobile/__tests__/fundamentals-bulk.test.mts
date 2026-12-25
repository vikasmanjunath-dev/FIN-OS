import test from 'node:test';
import assert from 'node:assert/strict';

// loadFundamentalsMany asks the bulk route once per chunk and only falls back to per-symbol requests for symbols the bulk answer lacks.
const calls: string[] = [];
(globalThis as any).fetch = async (url: string) => {
  calls.push(String(url));
  const u = new URL(String(url));
  if (u.pathname === '/api/fundamentals' && u.searchParams.get('symbols')) {
    const syms = u.searchParams.get('symbols')!.split(',');
    return new Response(JSON.stringify({ fundamentals: syms.filter(s => s !== 'MISSING').reverse().map(s => ({ symbol: s, pe_ratio: 10, sector: 'IT' })) }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  const sym = decodeURIComponent(u.pathname.split('/').pop() ?? '');
  return new Response(JSON.stringify({ symbol: sym, pe_ratio: 20, sector: 'Single' }), { status: 200, headers: { 'content-type': 'application/json' } });
};

test('bulk route is used once for many symbols; a symbol missing from it falls back to the single route; rows match by symbol, not position', async () => {
  const api = await import('../lib/marketDataApi.ts');
  const res = await api.loadFundamentalsMany(['TCS', 'INFY', 'MISSING'], { concurrency: 2 });
  const bulkCalls = calls.filter(c => c.includes('/api/fundamentals?symbols='));
  const singleCalls = calls.filter(c => /\/api\/fundamentals\/[A-Z]+/.test(c));
  assert.equal(bulkCalls.length, 1);
  assert.deepEqual(singleCalls.map(c => c.split('/').pop()), ['MISSING']);
  assert.equal(res.TCS.data?.sector, 'IT');          // from the bulk answer (reversed order, matched by symbol)
  assert.equal(res.INFY.data?.sector, 'IT');
  assert.equal(res.MISSING.data?.sector, 'Single');  // fallback
});
