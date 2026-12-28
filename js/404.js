/* Not-found page (IDEA-048): search the tool index and offer the pages visited this session. Text nodes only. */
(function () {
  var box = document.getElementById('nf-search'), out = document.getElementById('nf-results');
  var status = document.getElementById('nf-status');
  if (!box || !out) return;
  var index = window.FinosSearchIndex || [];
  function row(href, title, desc) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = href; a.textContent = title; li.appendChild(a);
    if (desc) { var s = document.createElement('small'); s.textContent = desc; li.appendChild(s); }
    return li;
  }
  function search() {
    function rank(e) { var t = e.title.toLowerCase(); return words.every(function (w) { return t.indexOf(w) !== -1; }) ? 0 : 1; }
    var words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    out.textContent = '';
    if (!words.length) { status.textContent = ''; return; }
    var hits = index.filter(function (e) {
      var text = (e.title + ' ' + (e.desc || '')).toLowerCase();
      return words.every(function (w) { return text.indexOf(w) !== -1; });
    }).sort(function (x, y) { return rank(x) - rank(y); }).slice(0, 8);
    hits.forEach(function (e) { out.appendChild(row(String(e.url).replace(/^\.\./, ''), e.title, e.desc)); });
    status.textContent = !index.length ? 'Search could not load. Use the links below.' : hits.length ? hits.length + ' shown' : 'No tool matches. Try a shorter word.';
  }
  box.addEventListener('input', search);
  var recent = [];
  try { recent = JSON.parse(sessionStorage.getItem('finos_recent_pages') || '[]'); } catch (_) { /* blocked or damaged: show none */ }
  var list = document.getElementById('nf-recent');
  recent.filter(function (r) { return r && typeof r.u === 'string' && r.u.charAt(0) === '/' && r.u.charAt(1) !== '/'; }).slice(0, 5)
    .forEach(function (r) { list.appendChild(row(r.u, String(r.t || r.u))); });
  if (list.children.length) document.getElementById('nf-recent-wrap').hidden = false;
})();
