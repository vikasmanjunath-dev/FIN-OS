/* Find a reel by words (IDEA-041). Searches titles and captions in English and Hindi, on this device. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosReelSearch = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  function textOf(value, out) {
    if (typeof value === 'string') out.push(value);
    else if (value && typeof value === 'object') Object.keys(value).forEach((k) => textOf(value[k], out));
    return out;
  }
  const fold = (s) => String(s == null ? '' : s).normalize('NFC').toLowerCase();
  /** Every word must appear somewhere in the reel; title matches come first. */
  function search(reels, query, limit) {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (!words.length || words.join('').length < 2) return [];
    const title = [], body = [];
    (reels || []).forEach((reel) => {
      const head = fold(textOf(reel.title, []).join(' '));
      if (words.every((w) => head.includes(w))) title.push(reel);
      else { const all = head + ' ' + fold(textOf(reel, []).join(' ')); if (words.every((w) => all.includes(w))) body.push(reel); }
    });
    return title.concat(body).slice(0, limit || 8);
  }
  const T = {
    en: { find: 'Find a reel', label: 'Words you remember from the reel', none: 'No reel has those words. Try one word.' },
    hi: { find: 'रील खोजें', label: 'रील के जो शब्द याद हों', none: 'किसी रील में ये शब्द नहीं हैं। एक शब्द से देखें।' },
  };
  function init() {
    const doc = root.document, row = doc && doc.querySelector('.rl-statusrow'), page = root.FinosReelsPage;
    if (!row || !page || !page.open) return;
    let lang = 'en';
    try { lang = root.localStorage.getItem('finos_lang') === 'hi' ? 'hi' : 'en'; } catch (_) { /* storage blocked: English */ }
    const btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'rl-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'rl-find');
    const box = doc.createElement('section');
    box.id = 'rl-find'; box.className = 'rl-moves'; box.hidden = true;
    const label = doc.createElement('label'); label.htmlFor = 'rl-find-q';
    const input = doc.createElement('input'); input.id = 'rl-find-q'; input.type = 'search'; input.autocomplete = 'off';
    input.style.cssText = 'width:100%;box-sizing:border-box;min-height:44px;margin:8px 0;padding:0 12px;border-radius:12px;font:inherit;border:2px solid var(--border-medium);background:var(--bg-surface);color:var(--text-primary)';
    const list = doc.createElement('ul'); list.className = 'rl-list';
    const note = doc.createElement('p'); note.className = 'rl-note'; note.setAttribute('role', 'status');
    box.append(label, input, list, note);
    row.appendChild(btn);
    row.insertAdjacentElement('afterend', box);
    const words = () => { btn.textContent = T[lang].find; label.textContent = T[lang].label; };
    function paint() {
      const found = search(page.state.reels, input.value);
      list.textContent = '';
      found.forEach((reel) => {
        const li = doc.createElement('li'), pick = doc.createElement('button');
        pick.type = 'button'; pick.className = 'rl-btn'; pick.textContent = reel.title[lang === 'hi' ? 1 : 0];
        pick.addEventListener('click', () => { toggle(false); page.open(reel.id); });
        li.appendChild(pick); list.appendChild(li);
      });
      note.textContent = !found.length && input.value.trim().length > 1 ? T[lang].none : '';
    }
    function toggle(open) { box.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { paint(); input.focus(); } }
    btn.addEventListener('click', () => toggle(box.hidden));
    input.addEventListener('input', paint);
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
    root.addEventListener('finos:lang', (e) => { if (e.detail && e.detail.lang) { lang = e.detail.lang === 'hi' ? 'hi' : 'en'; words(); paint(); } });
    doc.querySelectorAll('.rl-lang button').forEach((b) => b.addEventListener('click', () => { lang = b.dataset.lang === 'hi' ? 'hi' : 'en'; words(); paint(); }));
    words();
  }
  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  }
  return { search };
});
