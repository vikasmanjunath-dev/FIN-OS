/* Shown by pwa-init.js when app data changed in another tab. */
(function () {
    if (!document.body || document.getElementById('finos-changed')) return;
    var bar = document.createElement('div');
    bar.id = 'finos-changed';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:10000;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;max-width:520px;margin:0 auto;padding:10px 14px;border-radius:14px;background:var(--bg-surface,#111a3a);color:var(--text-primary,#fff);border:2px solid var(--border-medium,#4f7cff)';
    var text = document.createElement('span');
    text.textContent = 'Your data changed in another tab.';
    bar.appendChild(text);
    [['Reload', function () { window.location.reload(); }], ['Later', function () { bar.remove(); }]].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = pair[0];
      b.style.cssText = 'min-height:44px;padding:0 14px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer';
      b.onclick = pair[1];
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
})();
