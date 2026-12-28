/* Keyboard shortcut list (IDEA-049): loaded on the first "?"; Escape or Close dismisses it (native dialog). */
(function () {
    function showShortcuts() {
      let d = document.getElementById('finos-shortcuts');
      if (!d) {
        d = document.createElement('dialog');
        d.id = 'finos-shortcuts';
        d.setAttribute('aria-labelledby', 'finos-shortcuts-title');
        d.style.cssText = 'border:2px solid var(--border-medium);border-radius:16px;background:var(--bg-surface);color:var(--text-primary);padding:20px;max-width:min(360px,90vw)';
        const h = document.createElement('h2'); h.id = 'finos-shortcuts-title'; h.textContent = 'Keyboard shortcuts'; h.style.cssText = 'margin:0 0 12px;font-size:1.1rem';
        const list = document.createElement('dl'); list.style.cssText = 'display:grid;grid-template-columns:auto 1fr;gap:8px 16px;margin:0 0 16px';
        [['/', 'Search tools'], ['↑ ↓ Enter', 'Move and open a search result'], ['Esc', 'Close search or this list'], ['?', 'Show this list']].forEach(([key, what]) => {
          const dt = document.createElement('dt'), k = document.createElement('kbd'), dd = document.createElement('dd');
          k.textContent = key; dt.appendChild(k); dd.textContent = what; dd.style.margin = '0'; list.append(dt, dd);
        });
        const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close';
        close.style.cssText = 'min-height:44px;padding:0 20px;border-radius:12px;border:2px solid var(--border-medium);background:transparent;color:inherit;font-weight:700;cursor:pointer';
        close.addEventListener('click', () => d.close());
        d.append(h, list, close);
        document.body.appendChild(d);
      }
      if (!d.open) d.showModal();
    }
  window.finosShowShortcuts = showShortcuts;
  showShortcuts();
})();
