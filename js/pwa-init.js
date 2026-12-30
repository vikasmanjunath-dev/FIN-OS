/* Save guard (IDEA-047): a full or blocked store must not lose data silently. The message itself loads only when a write fails. */
(function () {
  if (typeof window === 'undefined' || !window.Storage || window.__finosSaveGuard) return;
  window.__finosSaveGuard = true;
  // Error log, kept only for people who switched it on (feedback page); it leaves the device only in a file they download.
  if (window.addEventListener) window.addEventListener('error', function (ev) {
    try {
      if (!ev.message || window.localStorage.getItem('finos_error_optin') !== '1') return;
      var log = JSON.parse(window.localStorage.getItem('finos_error_log') || '[]');
      var d = new Date(), day = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      log.push({ day: day, page: location.pathname.replace(/^\//, ''), message: String(ev.message).replace(/\S+@\S+|https?:\S+/g, '').replace(/\d/g, '#').slice(0, 160) });
      window.localStorage.setItem('finos_error_log', JSON.stringify(log.slice(-20)));
    } catch (e) { /* the log is optional */ }
  });
  // Small features that cost nothing unless switched on: the sample-data bar and "Hide amounts".
  try {
    var add = function (name) {
      var el = document.createElement('script');
      el.src = (/\/(html|voiceagent|calculators)\//.test(location.pathname) ? '/' : './') + 'js/' + name + '.js';
      (document.head || document.documentElement).appendChild(el);
    };
    if (window.localStorage.getItem('finos_sample') !== null && !window.FinosSample) add('finos-sample');
    if (window.localStorage.getItem('finos_hide_amounts') === '1' || /settings/.test(location.pathname)) add('finos-hide-amounts');
  } catch (e) { /* storage blocked: nothing to restore */ }
  var original = window.Storage.prototype.setItem, asked = false;
  window.Storage.prototype.setItem = function (key) {
    try { return original.apply(this, arguments); }
    catch (e) {
      // app data only: feature probes and third-party keys fail quietly as before
      if (!asked && this === window.localStorage && /^finos/i.test(String(key))) {
        asked = true;
        var s = document.createElement('script');
        s.src = (/\/(html|voiceagent|calculators)\//.test(location.pathname) ? '/' : './') + 'js/finos-save-warning.js';
        (document.head || document.documentElement).appendChild(s);
      }
      throw e;
    }
  };
})();

/**
 * FIN•OS PWA Init — Phase 2
 * Safe SW registration: never reloads the page mid-stream.
 *
 * Key rules:
 *  1. On localhost: unregister SW + clear caches (dev mode — always fresh).
 *  2. On production: register SW; listen for updates.
 *  3. On SW update: wait until the AI is idle before activating the new SW.
 *     This prevents controllerchange from interrupting a streaming response.
 */

// Resolve sibling script URLs from this file's own location (works from html/ and calculators/ pages).
var _finosJsBase = (document.currentScript && document.currentScript.src)
  ? document.currentScript.src.replace(/[^/]*$/, '')
  : null;

// Global flag that QFT / Arya / VoiceAgent set to true while streaming
window._aiStreamActive = false;

if ('serviceWorker' in navigator && !window._pwaInitDone) {
  window._pwaInitDone = true;
  window.addEventListener('load', function () {
    const isLocalhost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);

    /* ── DEV MODE: disable SW entirely ──────────────────────────────────── */
    if (isLocalhost) {
      if (sessionStorage.getItem('_pwa_dev_cleaned')) return;
      try { sessionStorage.setItem('_pwa_dev_cleaned', '1'); } catch {}

      navigator.serviceWorker.getRegistrations()
        .then(function (regs) {
          if (!regs.length) return;
          return Promise.all(regs.map(function (reg) { return reg.unregister(); }));
        })
        .then(function () {
          if (window.caches && typeof window.caches.keys === 'function') {
            return window.caches.keys().then(function (keys) {
              return Promise.all(keys.map(function (key) { return window.caches.delete(key); }));
            });
          }
        })
        .then(function () {
          console.log('[FIN-OS] Dev mode: SW disabled, caches cleared.');
        })
        .catch(function (err) {
          console.warn('[FIN-OS] Dev SW cleanup failed:', err);
        });
      return;
    }

    /* ── PRODUCTION: register SW + safe update handling ─────────────────── */
    navigator.serviceWorker.register('../sw.js', { scope: '../' })
      .then(function (reg) {
        console.log('[FIN-OS] SW registered', reg.scope);

        // When a new SW has installed and is waiting, prompt it to activate
        // ONLY when the AI is not mid-stream.
        function trySkipWaiting(waiting) {
          if (!waiting) return;

          function doSkip() {
            console.log('[FIN-OS] SW update: activating (AI idle).');
            waiting.postMessage({ type: 'SKIP_WAITING' });
          }

          // If AI is streaming, wait for it to finish
          if (window._aiStreamActive) {
            var poll = setInterval(function () {
              if (!window._aiStreamActive) {
                clearInterval(poll);
                setTimeout(doSkip, 500); // small buffer after stream ends
              }
            }, 500);
          } else {
            // Idle — safe to update after a brief delay
            setTimeout(doSkip, 3000);
          }
        }

        // SW waiting already (page was opened after new SW installed)
        if (reg.waiting) {
          trySkipWaiting(reg.waiting);
        }

        // SW installed while page is open
        reg.addEventListener('updatefound', function () {
          var newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', function () {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              trySkipWaiting(newWorker);
            }
          });
        });
      })
      .catch(function (err) {
        console.warn('[FIN-OS] SW registration failed:', err);
      });

    // On controllerchange: reload the page ONLY when not mid-stream
    // A reload here must never cost the user anything: not on the first install (nothing is stale
    // yet), and not once they have typed (the next page load picks up the new version anyway).
    var hadController = !!navigator.serviceWorker.controller;
    var userTyped = false;
    document.addEventListener('input', function () { userTyped = true; }, true);
    function reloadIfSafe() { if (!userTyped) window.location.reload(); }
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      if (window._aiStreamActive) {
        // Wait for stream to finish, then reload
        var poll = setInterval(function () {
          if (!window._aiStreamActive) {
            clearInterval(poll);
            setTimeout(function () { reloadIfSafe(); }, 300);
          }
        }, 500);
      } else {
        reloadIfSafe();
      }
    });
  });
}

/* ── Reminders: tell the user about SIP debits, renewals, maturities and tax dates that are close.
      Loaded lazily a couple of seconds after page load so it never competes with first paint. ── */
if (_finosJsBase) {
  var _vaultOn = false;
  try { _vaultOn = !!localStorage.getItem('finos_vault_meta'); } catch (e) { /* private mode */ }
  if (_vaultOn && !window.FinosVault) {                 // lock off (the default) → nothing is downloaded
    var _vault = document.createElement('script');
    _vault.src = _finosJsBase + 'finos-vault.js';
    _vault.onload = function () { try { window.FinosVault.startIdleLock(); } catch (e) { /* best effort */ } };
    document.head.appendChild(_vault);
  }
}

/* Opt-in usage counts (Privacy & your data → 'usage'): nothing is downloaded for anyone who has not switched it on. */
try {
  if (_finosJsBase && !window.FinosFeedback && ((v)=>v&&typeof v==='object'&&!Array.isArray(v)?v:{})(JSON.parse(localStorage.getItem('finos_consents')||'{}')).usage.granted === true) {
    var _pv = document.createElement('script'), _fb = document.createElement('script');
    _pv.src = _finosJsBase + 'finos-privacy.js'; _fb.src = _finosJsBase + 'finos-feedback.js';
    _pv.onload = function () { document.head.appendChild(_fb); };
    _fb.onload = function () { window.FinosFeedback.Usage.count(location.pathname); };
    document.head.appendChild(_pv);
  }
} catch (e) { /* no consent record, or private mode: nothing to do */ }

if (_finosJsBase) {
  var _lang = 'en';
  try { _lang = localStorage.getItem('finos_lang') || 'en'; } catch (e) { /* private mode */ }
  if (_lang !== 'en') {                                   // English users never download the translation engine
    if (!window.FinosI18n && !window.__finosI18nLoading) {
      window.__finosI18nLoading = true;                   // the widget can start it too; only one of them should
      var _i18n = document.createElement('script');
      _i18n.src = _finosJsBase + 'finos-i18n.js';
      _i18n.onload = function () { window.FinosI18n.init(); };
      document.head.appendChild(_i18n);
    } else if (window.FinosI18n && window.FinosI18n.lang && window.FinosI18n.lang() === 'en') {   // still loading: its own onload applies it
      window.FinosI18n.init();                            // a page that includes the engine itself (settings) still has to apply the saved language
    }
  }
}

if (_finosJsBase && !window.FinosContrast) {
  // Light-theme text safety net (js/finos-contrast.js). Dark-theme visitors never download it; it also reverts itself if
  // the theme is switched to dark later, and starts if they switch to light — so load it whenever either could happen.
  var _ct = null;
  try { _ct = localStorage.getItem('finos-theme') || localStorage.getItem('theme'); } catch (e) { /* private mode */ }
  var _loadContrast = function () {
    if (window.FinosContrast) return;
    var c = document.createElement('script'); c.src = _finosJsBase + 'finos-contrast.js'; c.async = true; document.head.appendChild(c);
  };
  if (_ct === 'light') _loadContrast();
  else new MutationObserver(function (m, o) { if (document.documentElement.getAttribute('data-theme') === 'light') { o.disconnect(); _loadContrast(); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* Money-action counter (on this device only; sent nowhere without the 'actions' consent). */
if (_finosJsBase && !window.FinosActions && !window.__finosActionsLoading) {
  window.__finosActionsLoading = true;
  var _act = document.createElement('script');
  _act.src = _finosJsBase + 'finos-actions.js';
  document.head.appendChild(_act);
}

if (_finosJsBase && !window.FinosA11y) {
  var _a11y = document.createElement('script');
  _a11y.src = _finosJsBase + 'finos-a11y.js';
  _a11y.async = true;
  document.head.appendChild(_a11y);
}

if (_finosJsBase && window.top === window.self && !window._finosRemindersBooted) {
  window._finosRemindersBooted = true;
  window.addEventListener('load', function () {
    setTimeout(function () {
      var s = document.createElement('script');
      s.src = _finosJsBase + 'finos-reminders.js';
      s.onload = function () { try { window.FinosReminders.boot(_finosJsBase); } catch (e) { /* reminders are best-effort */ } };
      document.head.appendChild(s);
    }, 2500);
  });
}

/* ── Install + offline awareness ─────────────────────────────────────────────
   window.FinosPWA.canInstall()   true once the browser says the app is installable
   window.FinosPWA.install()      shows the native install prompt → 'accepted' | 'dismissed' | 'unavailable'
   window.FinosPWA.isInstalled()  true when running as an installed app
   Fires 'finos:installable' / 'finos:installed' on window so UI (Settings) can react. */
(function () {
  var deferred = null;
  window.FinosPWA = {
    canInstall: function () { return !!deferred; },
    isInstalled: function () {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    },
    install: function () {
      if (!deferred) return Promise.resolve('unavailable');
      var d = deferred; deferred = null;
      d.prompt();
      return d.userChoice.then(function (c) { return c.outcome; });
    }
  };
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();                       // we show our own button in Settings instead of the mini-infobar
    deferred = e;
    window.dispatchEvent(new Event('finos:installable'));
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    window.dispatchEvent(new Event('finos:installed'));
  });

  function toast(o) { try { window.FiNOS && window.FiNOS.toast && window.FiNOS.toast.show(o); } catch (e) { /* toast is optional */ } }
  window.addEventListener('offline', function () {
    toast({ title: "You're offline", msg: 'Showing saved data. Live prices and Arya need a connection.', type: 'warning', duration: 6000 });
  });
  window.addEventListener('online', function () {
    toast({ title: 'Back online', msg: 'Live data is available again.', type: 'success', duration: 3000 });
  });
})();

// keep the phone's browser bar the same colour as the page in both themes
(function () {
  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta || !window.MutationObserver) return;
  var dark = meta.getAttribute('content');
  var sync = function () {
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    var bg = light && getComputedStyle(document.documentElement).getPropertyValue('--bg-main').trim();
    meta.setAttribute('content', bg || dark);
  };
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  sync();
}());

/* Pages visited this session, so the not-found page can offer a way back (IDEA-048). Never leaves the tab. */
(function () {
  try {
    var u = location.pathname;
    if (!/\/(html\/[^/]+\.html)$/.test(u)) return;
    var list = JSON.parse(sessionStorage.getItem('finos_recent_pages') || '[]').filter(function (r) { return r.u !== u; });
    list.unshift({ u: u, t: document.title.split(/\s[|—–-]\s/)[0] });
    sessionStorage.setItem('finos_recent_pages', JSON.stringify(list.slice(0, 5)));
  } catch (_) { /* storage blocked: the list is a convenience */ }
})();

// Changed in another tab (IDEA-046): the bar loads only when it happens.
(function () {
  if (typeof window === 'undefined' || !window.addEventListener) return;
  var asked = false;
  window.addEventListener('storage', function (e) {
    if (asked || !/^finos_(transactions|goals|budgets|fd_portfolio|insurance_policies|subscriptions|networth_history)/.test(e.key || '')) return;
    asked = true;
    var s = document.createElement('script');
    s.src = (/\/(html|voiceagent|calculators)\//.test(location.pathname) ? '/' : './') + 'js/finos-changed-bar.js';
    (document.head || document.documentElement).appendChild(s);
  });
})();
