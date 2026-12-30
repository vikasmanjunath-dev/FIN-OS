/* Trades and tags are user input (typed, synced or restored) and many scripts put them into innerHTML.
   Neutralise markup characters in one place: every read of a TradeBook key goes through here. */
(() => {
  const KEYS = /^(tradebook|tb)_/;
  const SAFE = { '<': '‹', '>': '›', '"': '″', "'": '’' };
  const read = Storage.prototype.getItem;
  Storage.prototype.getItem = function (key) {
    const raw = read.call(this, key);
    if (!raw || !KEYS.test(key)) return raw;
    try {
      let value = JSON.parse(raw, (_, v) => (typeof v === 'string' ? v.replace(/[<>"']/g, (c) => SAFE[c]) : v));
      // Every screen sorts and groups trades by date and symbol: one undated row used to blank them all.
      if (key === 'tradebook_trades' && Array.isArray(value)) {
        const text = (v) => (typeof v === 'string' ? v : '');
        value = value.filter((t) => t && typeof t === 'object' && !Array.isArray(t))
          .map((t) => ({ ...t, date: text(t.date), symbol: text(t.symbol) }));
      }
      return JSON.stringify(value);
    } catch { return raw; }
  };
  // Some views render the object just typed, before it is read back, so markup characters are swapped as they are entered.
  if (typeof document === 'undefined') return;
  const swap = (e) => {
    const el = e.target;
    if (!el || !/^(INPUT|TEXTAREA)$/.test(el.tagName) || !/^(text|search|textarea)$/.test(el.type) || !/[<>"]/.test(el.value)) return;
    const at = el.selectionStart;
    el.value = el.value.replace(/[<>"]/g, (c) => SAFE[c]);
    el.setSelectionRange(at, at);
  };
  document.addEventListener('input', swap, true);
  document.addEventListener('change', swap, true);
})();
