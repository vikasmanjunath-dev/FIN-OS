// Keyboard behaviour for a modal: focus moves in on open, Tab stays inside, Escape closes,
// and focus returns to whatever had it before.
(function () {
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  window.FinosDialogKeys = function (el, isOpen, close) {
    if (!el) return;
    var last = null, opener = null, open = false;
    function items() {
      return Array.prototype.filter.call(el.querySelectorAll(FOCUSABLE), function (n) { return n.getClientRects().length > 0; });
    }
    function enter() {
      if (!el.contains(document.activeElement) && items()[0]) items()[0].focus();
    }
    function sync() {
      var now = isOpen(el);
      if (now && !open) { opener = last; setTimeout(function () { if (isOpen(el)) enter(); }, 100); }
      if (!now && open && opener && opener.isConnected) opener.focus();
      open = now;
    }
    document.addEventListener('focusin', function (e) { if (!el.contains(e.target)) last = e.target; });
    new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('keydown', function (e) {
      if (!isOpen(el)) return;
      if (e.key === 'Escape' && close) { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var list = items();
      if (!list.length) return;
      var first = list[0], end = list[list.length - 1];
      if (!el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    });
    sync();
  };
})();
