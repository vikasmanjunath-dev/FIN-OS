/* Remembered sign-in hint (IDEA-035): only a masked address, only if the person ticks the box, and removable. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosEmailHint = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const KEY = 'finos_email_hint';
  /** "asha.k@example.com" → "a•••@example.com"; anything that is not an address gives ''. */
  function mask(email) {
    const m = String(email == null ? '' : email).trim().match(/^([^\s@])[^\s@]*@([^\s@]+\.[^\s@]+)$/);
    return m ? `${m[1]}•••@${m[2]}` : '';
  }
  function record(email) {
    const box = root.document.getElementById('rememberEmail');
    try {
      if (box && box.checked && mask(email)) root.localStorage.setItem(KEY, mask(email));
      else root.localStorage.removeItem(KEY);
    } catch (_) { /* storage blocked: nothing is remembered */ }
  }
  function init() {
    const doc = root.document, line = doc.getElementById('emailHint');
    if (!line) return;
    let saved = '';
    try { saved = root.localStorage.getItem(KEY) || ''; } catch (_) { /* nothing to show */ }
    if (!/^[^\s@]•••@[^\s@]+$/.test(saved)) return;
    line.querySelector('span').textContent = 'Last signed in as ' + saved;
    line.hidden = false;
    doc.getElementById('rememberEmail').checked = true;
    line.querySelector('button').addEventListener('click', () => {
      try { root.localStorage.removeItem(KEY); } catch (_) { /* already unavailable */ }
      line.hidden = true;
      doc.getElementById('rememberEmail').checked = false;
    });
  }
  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init); else init();
  }
  return { mask, record };
});
