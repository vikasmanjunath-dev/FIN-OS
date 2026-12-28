/** Vault boot gate: the FIRST script in <head>. With the passcode lock on and this tab not unlocked, stop the page here, so no
 *  tracker script runs against empty storage, and show the lock screen. Also stands in memory storage when storage is blocked. */
try { window.localStorage.length; } catch (e) {
  ['localStorage', 'sessionStorage'].forEach((name) => {
    const m = new Map();
    Object.defineProperty(window, name, { value: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
      removeItem: (k) => m.delete(k), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } } });
  });
  addEventListener('DOMContentLoaded', () => document.body.prepend(Object.assign(document.createElement('p'), { textContent: 'Your browser is blocking storage: nothing you enter here will be saved.' })));
}
(function () {
  try {
    if (!localStorage.getItem('finos_vault_meta')) return;            // lock not enabled
    if (sessionStorage.getItem('finos_unlocked')) return;             // already unlocked in this tab
    var me = document.currentScript;
    var base = me && me.src ? me.src.replace(/[^/]*$/, '') : '../js/';
    var theme = localStorage.getItem('finos-theme') || 'dark';
    window.stop();                                                    // abort the parser: nothing after this script ever runs
    // (document.open()/write() is a no-op inside a parser-inserted script, so replace the DOM directly.)
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.innerHTML =
      '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>FIN\u2022OS \u2014 Locked</title>' +
      '<style>html,body{margin:0;background:#0b0d12;color:#f0f2f8;font-family:system-ui,-apple-system,sans-serif}' +
      '[data-theme="light"] body{background:#f5f7fb;color:#0b0d12}</style></head>' +
      '<body><div id="finos-lock-root"></div></body>';
    var s = document.createElement('script');
    s.src = base + 'finos-vault.js';
    document.body.appendChild(s);
  } catch (e) { /* never block the page because the gate itself failed */ }
})();
