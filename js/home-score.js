/* The Home hero: the user's saved Money Score and next moves. No score saved → an honest empty state. */
(function () {
  'use strict';
  const header = document.querySelector('.main .header');
  const MS = window.FinosMoneyScore;
  if (!header || !MS) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const link = (cls, href, text) => { const a = el('a', cls, text); a.href = href; return a; };

  const saved = MS.load();
  const score = saved && Number.isFinite(saved.score) ? saved.score : null;
  const pillars = (score !== null && Array.isArray(saved.pillars)) ? saved.pillars : [];
  const band = score === null ? null : MS.BANDS.filter((b) => score >= b.min).pop();
  let actions = [];
  if (score !== null && saved.inputs) {
    try { const r = MS.compute(saved.inputs); if (r.ok) actions = r.actions; } catch (e) { /* old saved shape: show the score only */ }
  }

  const wrap = el('div', 'sb');
  const hero = el('section', 'sb-hero');
  hero.setAttribute('aria-labelledby', 'sb-title');
  const title = el('h2', 'sb-title', score === null ? 'One number for your money' : 'Your Money Score');
  title.id = 'sb-title';
  hero.appendChild(title);

  const big = el('p', 'sb-big');
  big.appendChild(el('span', 'sb-num', score === null ? '?' : String(score)));
  big.appendChild(el('span', 'sb-of', 'out of 100'));
  hero.appendChild(big);
  hero.appendChild(el('p', 'sb-band', band ? band.label : 'Not scored yet'));

  const meter = el('div', 'sb-meter');
  meter.setAttribute('role', 'img');
  meter.setAttribute('aria-label', score === null
    ? 'Six parts make up the score. None filled yet.'
    : 'Score by part: ' + pillars.map((p) => MS.LABELS[p.id] + ' ' + p.score).join(', '));
  Object.keys(MS.WEIGHTS).forEach((id) => {
    const bar = el('i');
    bar.style.flex = String(MS.WEIGHTS[id]);
    const p = pillars.find((x) => x.id === id);
    const fill = el('b');
    fill.style.height = (p ? Math.max(4, p.score) : 0) + '%';
    bar.appendChild(fill);
    meter.appendChild(bar);
  });
  hero.appendChild(meter);

  hero.appendChild(link('sb-cta', actions[0] ? actions[0].href : 'money-score.html',
    score === null ? 'Get my score' : actions[0] ? 'Make my first move' : 'Update my score'));
  hero.appendChild(el('p', 'sb-note', score === null
    ? 'Ten quick questions, about a minute. Your answers stay on this device.'
    : 'Based on the numbers you gave. It stays on this device.'));
  wrap.appendChild(hero);

  if (actions.length) {
    const next = el('section', 'sb-next');
    next.appendChild(el('h2', '', actions.length === 1 ? 'Your next move' : 'Your next ' + actions.length + ' moves'));
    const list = el('ol', 'sb-moves');
    actions.forEach((a) => {
      const li = el('li');
      const row = link('', a.href);
      const body = el('span');
      body.appendChild(el('strong', '', a.title));
      body.appendChild(el('small', '', a.detail));
      row.appendChild(body);
      if (a.gain > 0) row.appendChild(el('em', '', '+' + a.gain));
      li.appendChild(row);
      list.appendChild(li);
    });
    next.appendChild(list);
    wrap.appendChild(next);
    document.body.classList.add('sb-has-moves');
  }

  header.insertAdjacentElement('afterend', wrap);
})();
