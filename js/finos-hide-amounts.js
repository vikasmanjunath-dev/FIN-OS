/* "Hide amounts": paints over rupee figures on screen for use in public. It highlights text ranges and never changes the page's
   text, so totals and calculations keep working. Charts drawn on canvas and figures inside input boxes are not covered. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosHideAmounts = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const KEY = 'finos_hide_amounts';
  const AMOUNT = /(?:₹|Rs\.?|INR)\s?-?\d[\d,]*(?:\.\d+)?(?:\s?(?:Lakhs?|Crores?|Cr|L|K)\b)?|(?<![\w.,])\d{1,3}(?:,\d{2,3})+(?:\.\d+)?(?:\s?(?:Lakhs?|Crores?|Cr|L|K)\b)?|(?<![\w.,])\d+(?:\.\d+)?\s?(?:Lakhs?|Crores?|Cr|L)\b/g;
  const spans = (text) => [...String(text).matchAll(AMOUNT)].map((m) => [m.index, m.index + m[0].length]);

  const doc = root.document;
  if (!doc) return { spans, KEY };
  const canPaint = !!(root.CSS && root.CSS.highlights && root.Highlight);
  let observer = null, queued = false;

  function paint() {
    queued = false;
    if (!canPaint || !doc.body) return;
    const ranges = [], walker = doc.createTreeWalker(doc.body, 4 /* text */);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentNode.nodeName)) continue;
      spans(node.nodeValue).forEach(([a, b]) => { const r = doc.createRange(); r.setStart(node, a); r.setEnd(node, b); ranges.push(r); });
    }
    root.CSS.highlights.set('finos-amounts', new root.Highlight(...ranges));
  }
  const queue = () => { if (!queued) { queued = true; root.requestAnimationFrame(paint); } };

  function apply(on) {
    doc.getElementById('finos-hide-style')?.remove();
    doc.getElementById('finos-show-amounts')?.remove();
    observer?.disconnect(); observer = null;
    if (canPaint) root.CSS.highlights.delete('finos-amounts');
    if (!on || !doc.body) return;
    const style = Object.assign(doc.createElement('style'), { id: 'finos-hide-style' });
    // where ranges cannot be highlighted, the whole page body is blurred instead
    style.textContent = canPaint ? '::highlight(finos-amounts){color:transparent;background-color:#7a8699;}' : 'main,.main-content,[class*="hero"]{filter:blur(9px);}';
    doc.head.appendChild(style);
    const show = Object.assign(doc.createElement('button'), { id: 'finos-show-amounts', type: 'button', textContent: 'Show amounts' });
    show.style.cssText = 'position:fixed;bottom:calc(76px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);white-space:nowrap;z-index:100000;min-height:44px;padding:0 16px;border-radius:999px;border:0;background:#C6F432;color:#06101F;font:700 13px system-ui,sans-serif;cursor:pointer;';
    show.addEventListener('click', () => set(false));
    doc.body.appendChild(show);
    observer = new root.MutationObserver(queue);
    observer.observe(doc.body, { subtree: true, childList: true, characterData: true });
    paint();
  }
  const isOn = () => { try { return root.localStorage.getItem(KEY) === '1'; } catch (_) { return false; } };
  function set(on) {
    try { if (on) root.localStorage.setItem(KEY, '1'); else root.localStorage.removeItem(KEY); } catch (_) { /* this page only */ }
    apply(on);
    const box = doc.getElementById('hideAmountsToggle'); if (box) box.checked = on;
  }
  const start = () => {
    apply(isOn());
    const box = doc.getElementById('hideAmountsToggle');
    if (box) { box.checked = isOn(); box.addEventListener('change', () => set(box.checked)); }
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  return { spans, KEY, set, isOn };
});
