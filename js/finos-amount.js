/* Amount shorthand (IDEA-007): inputs marked data-amount accept 5,00,000 · 50k · 5L · 1.2cr and show what was understood. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosAmount = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const UNIT = { '': 1, k: 1e3, l: 1e5, lac: 1e5, lacs: 1e5, lakh: 1e5, lakhs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 };
  // Commas are accepted only where they group digits (Indian or western); "1,5" is refused rather than read as 15.
  const NUMBER = /^(\d+|\d{1,3}(,\d{3})+|\d{1,2}(,\d{2})*,\d{3})(\.\d+)?$|^\.\d+$/;
  function parse(text) {
    const m = String(text == null ? '' : text).trim().toLowerCase().replace(/^(₹|rs\.?|inr)\s*/, '').match(/^([\d.,]+)\s*([a-z]*)$/);
    if (!m || !NUMBER.test(m[1]) || !Object.prototype.hasOwnProperty.call(UNIT, m[2])) return null;
    return Math.round(Number(m[1].replace(/,/g, '')) * UNIT[m[2]] * 100) / 100;
  }
  function wire(input) {
    if (input.dataset.amountWired) return;
    input.dataset.amountWired = '1';
    input.type = 'text';
    input.inputMode = 'text';
    const hint = root.document.createElement('small');
    hint.setAttribute('role', 'status');
    hint.style.cssText = 'display:block;margin-top:4px;color:var(--text-secondary)';
    input.insertAdjacentElement('afterend', hint);
    const show = () => {
      const n = parse(input.value);
      hint.textContent = !input.value.trim() ? '' : n === null ? 'Type a number like 50000, 5L or 1.2cr' : '= ₹' + n.toLocaleString('en-IN');
    };
    input.addEventListener('input', show);
    // Hand the plain number to the code that reads .value; capture runs before page handlers.
    input.addEventListener('change', () => { const n = parse(input.value); if (n !== null) input.value = String(n); show(); }, true);
  }
  if (root.document && root.document.addEventListener) {
    // Delegated, so inputs created later (modals) are covered without each page calling anything.
    root.document.addEventListener('focusin', (e) => { if (e.target && e.target.matches && e.target.matches('input[data-amount]')) wire(e.target); });
  }
  return { parse, wire };
});
