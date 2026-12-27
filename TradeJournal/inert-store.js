/* Trades and tags are user input (typed, synced or restored) and many scripts put them into innerHTML.
   Neutralise markup characters in one place: every read of these two keys goes through here. */
(() => {
  const KEYS = /^tradebook_(trades|tags)$/;
  const SAFE = { '<': '‹', '>': '›', '"': '″', "'": '’' };
  const read = Storage.prototype.getItem;
  Storage.prototype.getItem = function (key) {
    const raw = read.call(this, key);
    if (!raw || !KEYS.test(key)) return raw;
    try {
      return JSON.stringify(JSON.parse(raw, (_, v) => (typeof v === 'string' ? v.replace(/[<>"']/g, (c) => SAFE[c]) : v)));
    } catch { return raw; }
  };
})();
