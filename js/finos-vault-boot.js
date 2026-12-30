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

/* Off the person's own computer, nothing here contacts a service on their machine until they have clicked or typed:
   browsers can ask permission for that, and a visitor who has done nothing has not asked for it. Once a local service
   has answered, later pages may reach it straight away. */
(function () {
  'use strict';
  try {
    if (typeof window === 'undefined' || !window.location || window.__finosLocalGuard) return;
    if (/^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)?$/.test(window.location.hostname || '')) return;
    window.__finosLocalGuard = true;
    var LOCAL = /^(https?|wss?):\/\/(localhost|127\.0\.0\.1|\[::1\])([:\/]|$)/i;
    var allowed = function () {
      var act = window.navigator && window.navigator.userActivation;
      if (!act || act.hasBeenActive) return true;          // a browser without this behaves as before
      try { return window.localStorage.getItem('finos_local_ai') === '1'; } catch (e) { return false; }
    };
    var remember = function () { try { window.localStorage.setItem('finos_local_ai', '1'); } catch (e) { /* not remembered */ } };
    var realFetch = window.fetch;
    if (realFetch) {
      window.fetch = function (input) {
        if (!LOCAL.test(String((input && input.url) || input))) return realFetch.apply(window, arguments);
        if (!allowed()) return Promise.reject(new TypeError('Local service not contacted before the page is used'));
        return realFetch.apply(window, arguments).then(function (r) { remember(); return r; });
      };
    }
    var Socket = window.WebSocket;
    if (Socket) {
      var Guarded = function (url, protocols) {
        if (LOCAL.test(String(url)) && !allowed()) throw new Error('Local service not contacted before the page is used');
        return protocols === undefined ? new Socket(url) : new Socket(url, protocols);
      };
      Guarded.prototype = Socket.prototype;
      ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (k) { Guarded[k] = Socket[k]; });
      window.WebSocket = Guarded;
    }
  } catch (e) { /* never break the page over this */ }
})();
