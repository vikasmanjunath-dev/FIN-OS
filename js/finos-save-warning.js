/* Shown by the save guard in pwa-init.js when a write of app data fails. */
(function () {
  var PRIVATE = /token|secret|vault|session|auth|password|passcode|api_?key/i;
  function download() {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^finos/i.test(k) && !PRIVATE.test(k)) data[k] = localStorage.getItem(k);
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'FIN-OS', exportedAt: new Date().toISOString(), data: data }, null, 2)], { type: 'application/json' }));
    a.download = 'finos-data.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function button(text, primary, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text;
    b.style.cssText = 'min-height:44px;padding:0 16px;border-radius:12px;font:700 14px/1 inherit;cursor:pointer;border:2px solid currentColor;' +
      (primary ? 'background:#B6FF3B;color:#06122B;border-color:#B6FF3B' : 'background:transparent;color:inherit');
    b.addEventListener('click', onClick);
    return b;
  }
  function warn() {
    if (!document.body || document.getElementById('finos-save-warning')) return;
    var box = document.createElement('div');
    box.id = 'finos-save-warning'; box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:100000;max-width:520px;margin:0 auto;padding:16px;border-radius:16px;background:#3A0B16;color:#fff;border:2px solid #FF6B8A;display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    var p = document.createElement('p');
    p.style.cssText = 'margin:0;flex:1 1 100%;font-weight:700';
    p.textContent = 'Your last change was not saved. Device storage is full or blocked.';
    box.appendChild(p);
    box.appendChild(button('Export my data', true, download));
    box.appendChild(button('Dismiss', false, function () { box.remove(); }));
    document.body.appendChild(box);
  }
  warn();
})();
