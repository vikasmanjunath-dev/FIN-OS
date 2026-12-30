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

test('TradeBook guard covers rules and snapshots, and swaps markup as it is typed', () => {
  class Storage { constructor(m) { this.m = m; } getItem(k) { return this.m[k] ?? null; } }
  const on = {};
  new Function('Storage', 'document', read('TradeJournal/inert-store.js'))(Storage, { addEventListener: (n, f) => { on[n] = f; } });
  assert.ok(!new Storage({ tradebook_rules: JSON.stringify([{ name: BAD }]) }).getItem('tradebook_rules').includes('<'));
  const field = { tagName: 'INPUT', type: 'text', value: 'a<b>"c', selectionStart: 2, setSelectionRange() {} };
  on.input({ target: field });
  assert.strictEqual(field.value, 'a‹b›″c');
});

for (const [file, needle] of [
  ['js/finos-health-score.js', "String(p.headline ?? '').replace"],
  ['js/arya-sidebar-panel.js', 'data-id="${_plain(r.id)}"'],
  ['html/simulator-landing.html', "replace(/</g,'&lt;').replace(/>/g,'&gt;')"],
  ['html/financial-hub.html', '<span class="msg-text">${_h(text)}</span>'],
  ['html/trading-brain.html', "replace(/[^A-Z0-9&.^=_-]/g,'')"],
]) test(`${file} keeps its escape`, () => assert.ok(read(file).includes(needle)));

test('TradeBook rows missing a date or symbol, and junk rows, cannot blank the screens', () => {
  class Storage { constructor(m) { this.m = m; } getItem(k) { return this.m[k] ?? null; } }
  new Function('Storage', read('TradeJournal/inert-store.js'))(Storage);
  const rows = JSON.parse(new Storage({ tradebook_trades: '[null,5,{"id":"1"},{"id":"2","date":"2026-01-02","symbol":"A","net":3}]' }).getItem('tradebook_trades'));
  assert.deepStrictEqual(rows, [{ id: '1', date: '', symbol: '' }, { id: '2', date: '2026-01-02', symbol: 'A', net: 3 }]);
});
