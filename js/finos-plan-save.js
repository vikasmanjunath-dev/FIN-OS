/* Save this plan (backlog 21): a dated snapshot of the retirement figures on this device; counts one "plan" action. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosPlanSave = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const KEY = 'finos_saved_plans', MAX = 12;
  const list = (raw) => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v.filter((p) => p && Number(p.required) > 0 && typeof p.day === 'string') : []; } catch (_) { return []; } };
  /** One snapshot per day (saving again updates it); returns null when the planner has no figures yet. */
  function add(saved, figures, day) {
    const required = Number(figures.required), corpus = Number(figures.corpus);
    if (!(Number.isFinite(required) && required > 0 && Number.isFinite(corpus) && corpus >= 0)) return null;
    const isNew = !saved.some((p) => p.day === day);
    return { isNew, plans: [{ day, required, corpus }].concat(saved.filter((p) => p.day !== day)).slice(0, MAX) };
  }
  /** Newest first, each with how the need and the on-track figure moved since the plan before it (null for the oldest). */
  function changes(plans) {
    return plans.map((p, i) => {
      const prev = plans[i + 1];
      return Object.assign({ need: prev ? p.required - prev.required : null, track: prev ? p.corpus - prev.corpus : null }, p);
    });
  }
  function init() {
    const doc = root.document, host = doc.querySelector('.rp-main-wrap');
    if (!host || doc.getElementById('rp-save')) return;
    const read = (k) => { try { return root.localStorage.getItem(k); } catch (_) { return null; } };
    const money = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
    const box = doc.createElement('div');
    box.style.cssText = 'margin:16px 0';
    const btn = doc.createElement('button');
    btn.id = 'rp-save'; btn.type = 'button'; btn.textContent = 'Save this plan';
    btn.style.cssText = 'min-height:44px;padding:0 18px;border-radius:12px;border:2px solid var(--border-medium);background:transparent;color:var(--text-primary);font:inherit;font-weight:700;cursor:pointer';
    const note = doc.createElement('p');
    note.setAttribute('role', 'status'); note.style.cssText = 'font-size:13px;color:var(--text-secondary)';
    const older = doc.createElement('details');
    older.style.cssText = 'font-size:13px;color:var(--text-secondary)';
    const moved = (n) => (n === null || !n ? '' : ` (${n > 0 ? '+' : '−'}${money(Math.abs(n))})`);
    const show = () => {
      const rows = changes(list(read(KEY))), last = rows[0];
      note.textContent = last ? `Saved ${last.day}: need ${money(last.required)}${moved(last.need)}, on track for ${money(last.corpus)}${moved(last.track)}.` : '';
      older.textContent = '';
      older.hidden = rows.length < 2;
      const head = doc.createElement('summary'), ul = doc.createElement('ul');
      head.textContent = 'Earlier saved plans'; head.style.cssText = 'min-height:44px;display:list-item;padding-top:12px;cursor:pointer';
      rows.slice(1).forEach((r) => {
        const li = doc.createElement('li');
        li.textContent = `${r.day}: need ${money(r.required)}, on track for ${money(r.corpus)}`;
        ul.appendChild(li);
      });
      older.append(head, ul);
    };
    btn.addEventListener('click', () => {
      const now = new Date();
      const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const next = add(list(read(KEY)), { required: read('finos_retire_required'), corpus: read('finos_retire_corpus') }, day);
      if (!next) { note.textContent = 'Fill in your age and monthly expense first, then save.'; return; }
      try { root.localStorage.setItem(KEY, JSON.stringify(next.plans)); } catch (_) { note.textContent = 'Could not save on this device.'; return; }
      if (next.isNew && root.FinosActions) root.FinosActions.record('plan');
      show();
    });
    box.append(btn, note, older);
    host.appendChild(box);
    show();
  }
  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  }
  return { add, list, changes };
});
