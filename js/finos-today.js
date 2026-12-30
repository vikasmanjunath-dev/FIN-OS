/* "Today": at most three things worth doing, from what is already saved: items due within a week, then the next move from
   the last Money Score. Mounts after #finos-budget-strip on the dashboard. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosToday = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const HREF = { tax: 'tax.html', insurance: 'insurance.html', sip: 'mf-intelligence.html', fd: 'fd-tracker.html', ppf: 'ppf-tracker.html', goal: 'life-goals-planner.html', budget: 'dashboard.html#finos-budget-strip', sub: 'subscription-tracker.html', backup: 'settings.html' };
  // The key is the whole English sentence; with no Hindi loaded it is shown as written.
  const tr = (key, params = {}) => {
    const i = root.FinosI18n;
    const raw = i && i.lang && i.lang() !== 'en' && i.t ? i.t(key, key) : key;
    return raw.replace(/\{(\w+)\}/g, (_, k) => params[k]);
  };
  const dueText = (n) => (n <= 0 ? tr('Due today') : n === 1 ? tr('Due tomorrow') : tr('Due in {n} days', { n }));
  const safeHref = (h) => (/^(?:\.\.\/)?[\w./-]+\.html(?:#[\w-]+)?$/.test(String(h)) ? String(h) : 'money-score.html');

  function pick(reminders, score) {
    const items = (Array.isArray(reminders) ? reminders : []).filter((r) => r && r.title).sort((a, b) => a.daysAway - b.daysAway)
      .map((r) => ({ title: String(r.title), note: r.type === 'budget' || r.type === 'backup' ? String(r.sub || '') : dueText(r.daysAway), href: HREF[r.type] || 'dashboard.html' }));
    const top = score && score.top;
    const move = top && top.title ? { title: String(top.title), note: top.gain > 0 ? tr('Could add {n} points to your Money Score', { n: top.gain }) : tr('From your Money Score'), href: safeHref(top.href) } : null;
    // one place is kept for the score's next move, so a busy week does not hide it
    return (move ? items.slice(0, 2).concat(move) : items.slice(0, 3));
  }

  const doc = root.document;
  if (!doc) return { pick };
  function render() {
    const anchor = doc.getElementById('finos-budget-strip');
    if (!anchor) return;
    let box = doc.getElementById('finos-today');
    if (!box) { box = Object.assign(doc.createElement('section'), { id: 'finos-today' }); box.setAttribute('aria-label', 'Today'); box.style.cssText = 'margin:16px 0;padding:16px 18px;border-radius:16px;border:1px solid rgba(128,128,128,.3);'; anchor.after(box); }
    let score = null, due = [];
    try { score = JSON.parse(root.localStorage.getItem('finos_money_score') || 'null'); } catch (_) { /* none */ }
    try { due = root.FinosReminders ? root.FinosReminders.upcoming(7) : []; } catch (_) { due = []; }
    const items = pick(due, score);
    box.textContent = '';
    box.appendChild(Object.assign(doc.createElement('h2'), { textContent: 'Today' })).style.cssText = 'margin:0 0 8px;font-size:17px;';
    let canTry = false;
    try { canTry = !!(root.FinosSample && root.FinosSample.canLoad(root.localStorage)); } catch (_) { /* storage blocked */ }
    if (canTry) {
      const b = box.appendChild(Object.assign(doc.createElement('button'), { type: 'button', textContent: 'Look around with sample data' }));
      b.style.cssText = 'min-height:44px;padding:0 14px;margin-bottom:8px;border-radius:10px;border:1px solid rgba(128,128,128,.5);background:transparent;color:inherit;cursor:pointer;';
      b.addEventListener('click', () => { try { if (root.FinosSample.load(root.localStorage)) root.location.reload(); } catch (_) { b.textContent = 'Could not load the sample'; } });
    }
    if (!items.length) {
      const p = box.appendChild(doc.createElement('p')); p.style.cssText = 'margin:0;font-size:14px;';
      p.append('Nothing is due this week. ', Object.assign(doc.createElement('a'), { href: 'money-score.html', textContent: 'Check your Money Score' }), ' to see what to do next.');
      return;
    }
    items.forEach((i) => {
      const a = box.appendChild(Object.assign(doc.createElement('a'), { href: i.href }));
      a.style.cssText = 'display:block;min-height:44px;padding:8px 0;border-top:1px solid rgba(128,128,128,.25);color:inherit;text-decoration:none;overflow-wrap:anywhere;';
      a.appendChild(Object.assign(doc.createElement('b'), { textContent: i.title })).style.cssText = 'display:block;font-size:14px;';
      a.appendChild(Object.assign(doc.createElement('span'), { textContent: i.note })).style.cssText = 'font-size:12.5px;opacity:.8;';
    });
  }
  // the reminder list loads a few seconds after the page, so draw once now and again when it has arrived
  const start = () => { render(); let tries = 0; const t = root.setInterval(() => { tries += 1; if (root.FinosReminders || tries > 20) { root.clearInterval(t); render(); } }, 500); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  return { pick };
});
