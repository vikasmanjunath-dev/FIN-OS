// Stored values reach innerHTML on the tracker pages and TradeBook; they must load inert.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, 'utf8');
const BAD = `"><img src=x onerror='a()'>`;

test('TradeBook trades and tags are neutralised on every read', () => {
  class Storage { constructor(m) { this.m = m; } getItem(k) { return this.m[k] ?? null; } }
  new Function('Storage', read('TradeJournal/inert-store.js'))(Storage);
  const s = new Storage({ tradebook_trades: JSON.stringify([{ symbol: BAD, strategy: 'M&M', pnl: 5 }]), other: BAD, tradebook_tags: '{bad' });
  const [t] = JSON.parse(s.getItem('tradebook_trades'));
  assert.ok(!/[<>"']/.test(t.symbol));
  assert.deepStrictEqual([t.strategy, t.pnl], ['M&M', 5]);
  assert.strictEqual(s.getItem('other'), BAD);
  assert.strictEqual(s.getItem('tradebook_tags'), '{bad');
});

test('TradeBook loads the guard before any script that reads trades', () => {
  const html = read('TradeJournal/index.html');
  assert.ok(html.indexOf('inert-store.js') > 0 && html.indexOf('inert-store.js') < html.indexOf('sync.js'));
});

for (const file of ['js/finos-fd-tracker.js', 'js/finos-sip-tracker.js', 'js/finos-passive-income.js']) {
  test(`${file} loads ids and text inert`, () => {
    const inert = new Function(`${read(file).match(/const inert = .*/)[0]} return inert;`)();
    const o = inert({ id: `1');a('`, fundName: BAD, amount: 3 });
    assert.strictEqual(o.id, '1a');
    assert.ok(!/[<>"]/.test(o.fundName));
    assert.strictEqual(o.amount, 3);
  });
}

test('net worth history keeps only real months', () => {
  assert.strictEqual(read('js/finos-net-worth.js').split('/^[\\d-]+$/.test(x.month)').length - 1, 2);
});
