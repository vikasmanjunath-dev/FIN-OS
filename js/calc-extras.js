/* Calculator extras, loaded by calc-explainer.js on first touch: a link to the numbers, saved sets to compare, print,
   yearly CSV, amounts in words and the SIP range. */
/* ── link to these numbers ──────────────────────────────────────────────
   Copies an address that reopens this calculator with the same inputs. The values go after "#", which browsers never send to
   the server, and only numbers are read back. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.addEventListener || !/\/calculators\//.test(location.pathname)) return;
  const fields = () => [...document.querySelectorAll('input[type="number"][id], input[type="range"][id]')]
    .filter((el) => !document.getElementById(el.id + 'Num'));   // where there is a typed box it wins: a slider snaps to its step
  function restore() {
    const given = new URLSearchParams(location.hash.slice(1));
    fields().forEach((el) => {
      const raw = given.get(el.id), value = Number(raw);
      if (raw === null || raw === '' || !Number.isFinite(value) || value < 0 || (el.max !== '' && value > Number(el.max))) return;
      el.value = String(value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  function address() {
    const q = new URLSearchParams();
    fields().forEach((el) => { if (el.value !== '') q.set(el.id, el.value); });
    return `${location.origin}${location.pathname}#${q}`;
  }
  /* ── up to three saved sets of numbers, side by side (finos_scenarios) ── */
  const STORE = 'finos_scenarios';
  const page = () => location.pathname.split('/').pop();
  const all = () => { try { const v = JSON.parse(localStorage.getItem(STORE) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; } };
  const saved = () => { const list = all()[page()]; return (Array.isArray(list) ? list : []).filter((x) => x && x.values && typeof x.values === 'object').slice(0, 3); };
  const keep = (list) => { try { localStorage.setItem(STORE, JSON.stringify(Object.assign(all(), { [page()]: list }))); return true; } catch (_) { return false; } };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  function snapshot() {
    const values = {}, out = {};
    fields().forEach((el) => { values[clean((document.querySelector(`label[for="${el.id}"]`) || {}).textContent) || el.id.replace(/Num$/, '')] = [el.id, el.value]; });
    [...document.querySelectorAll('[id]')].filter((el) => !el.children.length && /^₹\s?[\d,.]/.test(el.textContent.trim()) && !el.closest('#calc-link'))
      .slice(0, 4).forEach((el) => { out[clean((el.previousElementSibling || {}).textContent) || el.id] = clean(el.textContent); });
    return { values, out };
  }
  function cell(tag, text, extra) { const el = document.createElement(tag); el.textContent = text; el.style.cssText = 'padding:6px 8px;text-align:right;border-bottom:1px solid var(--border-soft,rgba(128,128,128,.3));' + (extra || ''); return el; }
  function table(box) {
    const host = box.querySelector('.cs-table'), list = saved();
    host.textContent = '';
    box.querySelector('.cs-save').disabled = list.length >= 3;
    if (!list.length) return;
    const tbl = document.createElement('table');
    tbl.style.cssText = 'width:100%;border-collapse:collapse;';
    const head = tbl.insertRow();
    head.appendChild(cell('th', ''));
    list.forEach((sc, i) => {
      const th = cell('th', '');
      const name = document.createElement('input');
      name.value = sc.name; name.maxLength = 20; name.setAttribute('aria-label', `Name of saved set ${i + 1}`);
      name.style.cssText = 'width:100%;min-width:70px;min-height:44px;text-align:right;background:transparent;color:inherit;border:1px solid var(--border-soft,rgba(128,128,128,.4));border-radius:8px;padding:4px 8px;';
      name.addEventListener('change', () => { const l = saved(); l[i].name = clean(name.value) || `Set ${i + 1}`; keep(l); table(box); });
      th.appendChild(name);
      [['Use', () => { Object.values(sc.values).forEach(([id, v]) => { const el = document.getElementById(id); if (el && Number.isFinite(Number(v))) { el.value = v; ['input', 'change'].forEach((t) => el.dispatchEvent(new Event(t, { bubbles: true }))); } }); }],
        ['Delete', () => { const l = saved(); l.splice(i, 1); keep(l); table(box); }]].forEach(([label, run]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label; b.setAttribute('aria-label', `${label} ${sc.name}`);
        b.style.cssText = 'min-height:44px;min-width:44px;margin:4px 0 0 4px;border-radius:8px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;';
        b.addEventListener('click', run);
        th.appendChild(b);
      });
      head.appendChild(th);
    });
    for (const [part, read] of [['values', (v) => (Array.isArray(v) ? v[1] : '')], ['out', (v) => v || '']]) {
      const names = [...new Set(list.flatMap((sc) => Object.keys(sc[part] || {})))];
      names.forEach((n) => {
        const row = tbl.insertRow(), cols = list.map((sc) => String(read((sc[part] || {})[n]) || '—'));
        row.appendChild(cell('th', n, 'text-align:left;font-weight:400;'));
        cols.forEach((v) => row.appendChild(cell('td', v, new Set(cols).size > 1 ? 'font-weight:700;' : '')));
      });
    }
    host.appendChild(tbl);
  }

  /* Printing: the inputs, results and the page's own notes on white paper, without menus, floating buttons or controls. */
  const PRINT = `@media print {
    :is(nav, aside, button, iframe, video, .sidebar, .mobile-nav, .bottom-nav, input[type="range"], [class*="fab" i], [id*="fab" i], [class*="widget" i], [id*="widget" i], [class*="explainer" i], [id*="explainer" i], [class*="bell" i], [class*="back" i], #floatThemeBtn, #arya-calc-panel):not(#_) { display: none !important; }
    html:not(#_), html:not(#_) body, html:not(#_) body *:not(#_) { background: #fff !important; color: #000 !important; box-shadow: none !important; text-shadow: none !important; -webkit-text-fill-color: #000 !important; transition: none !important; animation: none !important; }
    html:not(#_) body { margin: 0 !important; padding: 0 !important; }
    canvas { max-width: 100% !important; }
  }`;

  /* ── year-by-year schedule as CSV (SIP and EMI). Fixed headings and numbers only, so no cell can be read as a formula. ── */
  const typed = (id) => Number((document.getElementById(id) || {}).value);
  const SCHEDULES = {
    'sip.html': () => {
      const p = typed('monthlyNum'), i = typed('rateNum') / 1200, months = Math.min(1200, Math.round(typed('timeNum') * 12));
      const rows = [['Year', 'Invested', 'Value']];
      for (let m = 12; m - 12 < months; m += 12) {
        const n = Math.min(m, months);
        rows.push([Math.ceil(n / 12), Math.round(p * n), Math.round(i === 0 ? p * n : p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i))]);
      }
      return p > 0 && months > 0 ? rows : null;
    },
    'emi.html': () => {
      const P = typed('loanNum'), r = typed('rateNum') / 1200, n = Math.min(1200, Math.round(typed('timeNum') * 12));
      if (!(P > 0 && n > 0 && r >= 0)) return null;
      const emi = r === 0 ? P / n : P * r * (Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
      const rows = [['Year', 'Principal paid', 'Interest paid', 'Balance']];
      let balance = P, principal = 0, interest = 0;
      for (let m = 1; m <= n; m++) {
        const int = balance * r, part = m === n ? balance : Math.min(emi - int, balance);
        balance -= part; principal += part; interest += int;
        if (m % 12 === 0 || m === n) { rows.push([Math.ceil(m / 12), Math.round(principal), Math.round(interest), Math.max(0, Math.round(balance))]); principal = 0; interest = 0; }
      }
      return rows;
    },
  };
  function download(note) {
    const rows = SCHEDULES[page()]();
    if (!rows) { note.textContent = 'Enter the amount and the number of years first.'; return; }
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\r\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: page().replace('.html', '') + '-yearly.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ── lakh / crore in words under money boxes. Hidden from screen readers: they already read the number. ── */
  const tr = (key, params) => {
    const i = window.FinosI18n;
    const raw = i && i.lang && i.lang() !== 'en' && i.t ? i.t(key, key) : key;
    return raw.replace(/\{(\w+)\}/g, (_, k) => params[k]);
  };
  const inWords = (n) => (n >= 1e7 ? `${+(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `${+(n / 1e5).toFixed(2)} lakh` : n >= 1e3 ? `${+(n / 1e3).toFixed(2)} thousand` : '');
  function words() {
    [...document.querySelectorAll('input[type="number"][id]')].forEach((el) => {
      const group = el.closest('.input-group, .field, .form-group') || el.parentElement;
      const label = document.querySelector(`label[for="${el.id}"]`) || group.querySelector('label');
      if (!label || !/₹/.test(label.textContent)) return;
      const note = document.createElement('span');
      note.className = 'amount-words';
      note.setAttribute('aria-hidden', 'true');
      note.style.cssText = 'display:block;font-size:12px;opacity:.75;margin-top:4px;';
      if (group !== el.parentElement) group.appendChild(note); else el.after(note);
      const paint = () => { note.textContent = inWords(Number(el.value)); };
      el.addEventListener('input', paint);
      const range = document.getElementById(el.id.replace(/Num$/, ''));
      if (range && range !== el) range.addEventListener('input', () => setTimeout(paint));
      paint();
    });
  }

  /* ── SIP: a range instead of one figure, from a fixed-seed simulation (same inputs, same answer). ── */
  const short = (n) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} crore` : `₹${(n / 1e5).toFixed(2)} lakh`);
  function range(box) {
    const line = box.appendChild(Object.assign(document.createElement('p'), { className: 'sip-range' }));
    line.style.cssText = 'margin:12px 0 0;line-height:1.6;';
    const paint = () => {
      const p = typed('monthlyNum'), rate = typed('rateNum') / 100, years = Math.min(60, Math.floor(typed('timeNum')));
      if (!(p > 0 && years >= 1 && rate >= 0) || !window.FinosMC) { line.textContent = ''; return; }
      const end = window.FinosMC.simulate({ startAge: 0, retireAge: years, endAge: years, assets: [{ name: 'fund', value: 1, mean: rate, vol: 0.15 }], monthlyContribution: p, inflation: 0, inflationVol: 0, runs: 2000, seed: 42 }).bands.pop();
      line.textContent = tr('If returns swing from year to year (15% assumed), after {years} years: 1 in 10 outcomes is below {low}, the middle one is {mid}, 1 in 10 is above {high}. A range for thinking with, not a promise.', { years, low: short(end.p10), mid: short(end.p50), high: short(end.p90) });
    };
    const load = document.createElement('script');
    load.src = '../../js/finos-montecarlo.js';
    load.onload = paint;
    document.head.appendChild(load);
    let wait;
    document.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(paint, 300); });
  }

  /* The SIP result in today's buying power: nominal / (1 + inflation)^years. */
  function todaysMoney(box) {
    const wrap = box.appendChild(document.createElement('div'));
    wrap.className = 'sip-real';
    wrap.innerHTML = '<label style="display:inline-flex;gap:8px;align-items:center;min-height:44px;cursor:pointer;"><input type="checkbox" style="width:18px;height:18px;"> Show in today’s rupees, with inflation at</label> <input type="number" min="0" max="20" step="0.5" value="6" aria-label="Inflation per year, percent" style="width:70px;min-height:44px;background:transparent;color:inherit;border:1px solid var(--border-soft,rgba(128,128,128,.4));border-radius:8px;padding:4px 8px;"> %<p role="status" style="margin:4px 0 0;"></p>';
    const [on, rate] = wrap.querySelectorAll('input'), out = wrap.querySelector('p');
    const paint = () => {
      const rows = on.checked && SCHEDULES['sip.html'](), i = Number(rate.value) / 100, years = typed('timeNum');
      out.textContent = rows && i >= 0 ? tr('{amount} then buys what {today} buys today.', { amount: short(rows[rows.length - 1][2]), today: short(rows[rows.length - 1][2] / Math.pow(1 + i, years)) }) : '';
    };
    let wait;
    document.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(paint, 100); });
    on.addEventListener('change', paint);
  }

  function mount() {
    if (!fields().length || document.getElementById('calc-link')) return;
    const box = document.createElement('div');
    box.id = 'calc-link';
    box.style.cssText = 'max-width:520px;margin:18px auto;padding:0 16px;text-align:center;font-size:13px;';
    box.innerHTML = '<button type="button" style="min-height:44px;padding:10px 18px;border-radius:12px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;">Copy a link to these numbers</button> <button type="button" class="cs-save" style="min-height:44px;padding:10px 18px;margin-top:6px;border-radius:12px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;">Save to compare (up to 3)</button> <button type="button" class="cs-print" style="min-height:44px;padding:10px 18px;margin-top:6px;border-radius:12px;border:1px solid var(--border-soft,rgba(128,128,128,.4));background:transparent;color:inherit;cursor:pointer;">Print</button><p role="status" style="margin:8px 0 0;overflow-wrap:anywhere;"></p><div class="cs-table" style="overflow-x:auto;text-align:right;"></div>';
    const note = box.querySelector('p');
    box.querySelector('button').addEventListener('click', () => {
      const url = address();
      const shown = () => { note.textContent = `Copy this link: ${url}`; };
      if (!navigator.clipboard) return shown();
      navigator.clipboard.writeText(url).then(() => { note.textContent = 'Link copied. Anyone you send it to sees these numbers.'; }, shown);
    });
    box.querySelector('.cs-save').addEventListener('click', () => {
      const list = saved();
      if (list.length >= 3) return;
      list.push(Object.assign({ name: `Set ${list.length + 1}` }, snapshot()));
      note.textContent = keep(list) ? '' : 'Could not save: browser storage is full or blocked.';
      table(box);
    });
    box.querySelector('.cs-print').addEventListener('click', () => window.print());
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: PRINT }));
    if (SCHEDULES[page()]) {
      const csv = box.querySelector('.cs-print').cloneNode();
      csv.className = 'cs-csv'; csv.textContent = 'Download yearly CSV';
      box.querySelector('.cs-print').after(' ', csv);
      csv.addEventListener('click', () => download(note));
    }
    (document.querySelector('main') || document.body).appendChild(box);
    restore();
    words();
    if (page() === 'sip.html') { todaysMoney(box); range(box); }
    table(box);
  }
  if (document.readyState === 'complete') mount(); else window.addEventListener('load', mount);
})();
