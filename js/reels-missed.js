/* Missed questions come back (IDEA-043): from the next day, until answered right on two separate days. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosReelMissed = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const KEY = 'finos_session_reels_web_missed';  // same prefix as the page's other lists: never in backups
  const DAY = /^\d{4}-\d{2}-\d{2}$/;
  function clean(v) {
    const out = {};
    if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
    Object.keys(v).slice(0, 600).forEach((id) => {
      const e = v[id];
      if (/^[a-z0-9-]{1,80}$/i.test(id) && e && DAY.test(e.day) && (e.right === 0 || e.right === 1)) out[id] = { day: e.day, right: e.right };
    });
    return out;
  }
  /** A wrong answer starts (or restarts) the count; a right one counts once a day and two clear it. */
  function judge(map, id, correct, day) {
    const next = Object.assign({}, map);
    if (!correct) next[id] = { day, right: 0 };
    else if (next[id] && next[id].day < day) {
      if (next[id].right >= 1) delete next[id]; else next[id] = { day, right: 1 };
    }
    return next;
  }
  const due = (map, today) => Object.keys(map).filter((id) => map[id].day < today);

  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const read = () => { try { return clean(JSON.parse(root.localStorage.getItem(KEY))); } catch (_) { return {}; } };
  function record(id, correct, skipped) {
    if (skipped) return;                      // skipping is always allowed and changes nothing
    try { root.localStorage.setItem(KEY, JSON.stringify(judge(read(), id, !!correct, today()))); } catch (_) { /* the save guard tells the person */ }
  }

  const T = { en: { btn: 'Try again', none: 'Nothing to retry today.' }, hi: { btn: 'फिर कोशिश करें', none: 'आज दोहराने को कुछ नहीं।' } };
  function init() {
    const doc = root.document, row = doc && doc.querySelector('.rl-statusrow'), page = root.FinosReelsPage;
    if (!row || !page || !page.open) return;
    let lang = 'en';
    try { lang = root.localStorage.getItem('finos_lang') === 'hi' ? 'hi' : 'en'; } catch (_) { /* English */ }
    if (!due(read(), today()).length) return;          // no button until there is something to retry
    const btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'rl-btn'; btn.setAttribute('aria-expanded', 'false');
    const box = doc.createElement('section');
    box.id = 'rl-retry'; box.className = 'rl-moves'; box.hidden = true;
    btn.setAttribute('aria-controls', box.id);
    const label = () => { btn.textContent = `${T[lang].btn} (${due(read(), today()).length})`; };
    function paint() {
      box.textContent = '';
      const reels = due(read(), today()).map((id) => page.state.reels.find((r) => r.id === id)).filter(Boolean).slice(0, 8);
      if (!reels.length) { const p = doc.createElement('p'); p.className = 'rl-note'; p.textContent = T[lang].none; box.appendChild(p); return; }
      reels.forEach((reel) => {
        const pick = doc.createElement('button');
        pick.type = 'button'; pick.className = 'rl-btn'; pick.textContent = reel.title[lang === 'hi' ? 1 : 0];
        pick.addEventListener('click', () => { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); page.open(reel.id); });
        box.appendChild(pick);
      });
    }
    btn.addEventListener('click', () => { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', box.hidden ? 'false' : 'true'); if (!box.hidden) paint(); });
    doc.querySelectorAll('.rl-lang button').forEach((b) => b.addEventListener('click', () => { lang = b.dataset.lang === 'hi' ? 'hi' : 'en'; label(); if (!box.hidden) paint(); }));
    label();
    row.appendChild(btn);
    row.insertAdjacentElement('afterend', box);
  }
  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  }
  return { KEY, clean, judge, due, record };
});
