/* Calculator history (IDEA-008): the last 5 sets of inputs per calculator, kept on this device and restorable in one tap. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosCalcHistory = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  const KEY = 'finos_calc_history', MAX = 5;
  function parse(raw) {
    try { const v = JSON.parse(raw); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; }
  }
  function runsOf(store, page) {
    const list = Object.prototype.hasOwnProperty.call(store, page) ? store[page] : null;
    return Array.isArray(list) ? list.filter((r) => r && r.v && typeof r.v === 'object') : [];
  }
  /** Newest first; a run identical to an older one moves to the top instead of repeating. */
  function addRun(store, page, values, at) {
    const same = JSON.stringify(values);
    const list = [{ t: at, v: values }].concat(runsOf(store, page).filter((r) => JSON.stringify(r.v) !== same)).slice(0, MAX);
    return Object.assign({}, store, { [page]: list });
  }

  /** "Use my numbers" (IDEA-006): matches a field to a saved profile value by its label. Unclear labels are left alone. */
  function myNumbers(fields, profile) {
    const found = {};   // value name -> matching field ids
    (fields || []).forEach(({ id, label }) => {
      const l = String(label || '').toLowerCase();
      if (/spouse|partner|other|second|extra|additional|retire|target|goal|future/.test(l)) return;
      const monthly = /monthly|per month/.test(l);
      const key = monthly && /income|salary|take.?home/.test(l) ? 'income' : monthly && /expense|spending/.test(l) ? 'expense'
        : /^(your |current )*age\b/.test(l) ? 'age' : '';
      if (key) (found[key] = found[key] || []).push(id);
    });
    const out = {};
    Object.keys(found).forEach((key) => {
      const n = Number(profile && profile[key]), ids = found[key];
      // a slider and its box are one field; two different fields (person A and B) mean we cannot know which is you
      if (!(Number.isFinite(n) && n > 0) || new Set(ids.map((i) => i.replace(/Num$/, ''))).size !== 1) return;
      ids.forEach((i) => { out[i] = String(n); });
    });
    return out;
  }

  function init() {
    const doc = root.document;
    const fields = () => Array.from(doc.querySelectorAll('main input[id], main select[id]'))
      .filter((el) => el.matches('select, [type=number], [type=range], [type=date], [data-amount]'));
    if (!fields().length || doc.getElementById('calc-history')) return;
    const page = root.location.pathname.split('/').pop();
    const read = () => { try { return parse(root.localStorage.getItem(KEY)); } catch (_) { return {}; } };
    const write = (store) => { try { root.localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* the save guard tells the person */ } };
    const nameOf = (el) => {
      const label = doc.querySelector(`label[for="${el.id}"]`) || (el.closest('.input-group') || el.parentElement).querySelector('label');
      return label ? label.textContent.replace(/\s*\(.*?\)\s*/g, ' ').trim() : el.id;
    };
    const box = doc.createElement('details');
    box.id = 'calc-history';
    box.style.cssText = 'margin:20px 0;padding:0 16px;border-radius:16px;border:2px solid var(--border-medium);color:var(--text-primary)';
    const head = doc.createElement('summary');
    head.textContent = 'Your last runs';
    head.style.cssText = 'min-height:44px;line-height:44px;font-weight:700;cursor:pointer';
    const body = doc.createElement('div');
    box.append(head, body);
    const button = (text, onClick) => {
      const b = doc.createElement('button');
      b.type = 'button'; b.textContent = text;
      b.style.cssText = 'display:block;width:100%;min-height:44px;margin:0 0 8px;padding:8px 12px;text-align:left;border-radius:12px;border:1px solid var(--border-medium);background:transparent;color:inherit;font:inherit;cursor:pointer';
      b.addEventListener('click', onClick);
      return b;
    };
    function restore(values) {
      // sliders first, then boxes: a typed value larger than its slider must win
      fields().sort((a, b) => (a.type === 'range' ? 0 : 1) - (b.type === 'range' ? 0 : 1)).forEach((el) => {
        if (!Object.prototype.hasOwnProperty.call(values, el.id)) return;
        el.value = values[el.id];
        el.dispatchEvent(new root.Event('input', { bubbles: true }));
        el.dispatchEvent(new root.Event('change', { bubbles: true }));
      });
    }
    function paint() {
      const runs = runsOf(read(), page);
      body.textContent = '';
      box.hidden = !runs.length;
      runs.forEach((run) => {
        const shown = fields().filter((el) => el.type !== 'range' && run.v[el.id]).slice(0, 3).map((el) => `${nameOf(el)} ${run.v[el.id]}`);
        const when = new Date(run.t);
        body.appendChild(button(`${Number.isNaN(when.getTime()) ? '' : when.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' · '}${shown.join(' · ')}`, () => restore(run.v)));
      });
      if (runs.length) body.appendChild(button('Clear these runs', () => { const store = read(); delete store[page]; write(store); paint(); }));
    }
    let timer = 0;
    function save() {
      clearTimeout(timer); timer = 0;
      const values = {};
      fields().forEach((el) => { values[el.id] = el.value; });
      write(addRun(read(), page, values, new Date().toISOString()));
      paint();
    }
    // Only what a person does is remembered: page defaults and restores (untrusted events) are not.
    const changed = (e) => { if (!e.isTrusted || !fields().includes(e.target)) return; clearTimeout(timer); timer = setTimeout(save, 3000); };
    doc.addEventListener('input', changed);
    doc.addEventListener('change', changed);
    root.addEventListener('pagehide', () => { if (timer) save(); });
    const stored = (k) => { try { return root.localStorage.getItem(k); } catch (_) { return null; } };
    const mine = myNumbers(fields().map((el) => ({ id: el.id, label: nameOf(el) })),
      { income: stored('finos_monthly_income'), expense: stored('finos_monthly_expense'), age: stored('finos_age') });
    const host = doc.querySelector('main') || doc.body;
    if (Object.keys(mine).length) {
      const use = button('Use my numbers', () => { restore(mine); save(); });   // only on a tap, never by itself
      use.id = 'calc-mine';
      use.style.textAlign = 'center';
      host.appendChild(use);
    }
    host.appendChild(box);
    paint();
  }

  if (root.document && root.document.addEventListener) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  }
  return { parse, runsOf, addRun, myNumbers };
});
