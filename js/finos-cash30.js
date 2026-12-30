/* The next 30 days (IDEA-005): money already known to come in or go out, with the lowest point marked. Not a forecast of everyday spending. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosCash30 = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };

  /** y-m-d with the day pulled back to the month's last day (31 April is 30 April, 29 Feb is 28 Feb). */
  const clamped = (y, m, d) => iso(new Date(y, m - 1, Math.min(d, new Date(y, m, 0).getDate())));

  /** The next time a yearly date (or a monthly pay day) falls inside [from, to]; '' when it does not. */
  function yearly(date, from, to) {
    if (!ISO.test(date || '')) return '';
    let hit = date;
    for (let y = Number(from.slice(0, 4)); hit < from && y <= Number(to.slice(0, 4)); y++) hit = clamped(y, Number(date.slice(5, 7)), Number(date.slice(8)));
    return hit >= from && hit <= to ? hit : '';
  }
  function payDays(day, from, to) {
    const out = [];
    if (!(Number.isInteger(day) && day >= 1 && day <= 31)) return out;
    const [y, m] = from.split('-').map(Number);
    for (let k = 0; k < 3; k++) { const d = clamped(y, m + k, day); if (d >= from && d <= to) out.push(d); }
    return out;
  }

  /** Every known item in the window. Sources are plain arrays so damaged storage simply contributes nothing. */
  function collect({ from, subs, occurrences, policies, lending, deposits, payDay, income, emiDay, emis, words }) {
    const word = (key, name) => ((words && words(key)) || key).replace('{name}', () => String(name));
    const to = addDays(from, 30), items = [];
    const add = (date, label, amount, from_) => { if (ISO.test(date) && date >= from && date <= to && Number.isFinite(amount) && amount !== 0) items.push({ date, label: String(label), amount, source: from_ || '' }); };
    const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
    list(subs).forEach((s) => (occurrences ? occurrences(s, from, to, 6) : []).forEach((d) => add(d, s.status === 'trial' ? word('{name} (trial ends)', s.name) : s.name, -(Number(s.amount) / (Number(s.split) > 1 ? Number(s.split) : 1)), 'subscription')));
    list(policies).forEach((p) => add(yearly(p.renewal_date, from, to), word('{name} premium', p.provider || 'Policy'), -Number(p.annual_premium), 'policy'));
    list(lending).filter((e) => !e.settled).forEach((e) => add(e.date, word(e.kind === 'lent' ? '{name} (owes you)' : '{name} (you owe)', e.person), e.kind === 'lent' ? Number(e.amount) : -Number(e.amount), 'lending'));
    list(deposits).forEach((d) => add(d.maturityDate, word('{name} matures', d.label), Number(d.maturityValue), 'deposit'));
    if (Number(income) > 0) payDays(payDay, from, to).forEach((d) => add(d, word('Salary', ''), Number(income)));
    list(emis).filter((e) => Number(e.amount) > 0).forEach((e) => payDays(emiDay, from, to).forEach((d) => add(d, word(e.label, ''), -Number(e.amount))));
    return items.sort((a, b) => a.date.localeCompare(b.date) || b.amount - a.amount);
  }

  /** Running balance after each item, and the index of the lowest point (-1 when it is the starting amount). */
  function timeline(items, start) {
    let balance = Number.isFinite(start) ? start : 0, low = balance, lowAt = -1;
    const rows = items.map((it, i) => {
      balance = Math.round((balance + it.amount) * 100) / 100;
      if (balance < low) { low = balance; lowAt = i; }
      return Object.assign({ balance }, it);
    });
    return { rows, low, lowAt, end: balance };
  }
  /* RFC 5545: lines of at most 75 bytes; continuation lines start with a space. */
  function fold(line) {
    let out = '', size = 0;
    for (const ch of line) {
      const bytes = new TextEncoder().encode(ch).length;
      if (size + bytes > 75) { out += '\r\n '; size = 1; }
      out += ch; size += bytes;
    }
    return out;
  }
  const hash = (s) => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7).toString(36);

  /** A calendar file of the dated items (IDEA-005 follow-up). One all-day event each; UIDs repeat so re-importing updates. */
  function toICS(items, now) {
    const text = (v) => String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/[\r\n]+/g, ' ');
    const stamp = (now || new Date()).toISOString().replace(/[-:]|\.\d+/g, '');
    const seen = {};   // the ID follows the item (date and name), not its place in the list, so a re-import updates the right event
    const uid = (it) => { const k = `${it.date}-${hash(it.label)}`; seen[k] = (seen[k] || 0) + 1; return `next30-${k}-${seen[k]}@finos`; };
    const events = items.flatMap((it) => ['BEGIN:VEVENT', `UID:${uid(it)}`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${it.date.replace(/-/g, '')}`, `SUMMARY:${text(`${it.label} ${it.amount > 0 ? '+' : '-'}₹${Math.abs(Math.round(it.amount)).toLocaleString('en-IN')}`)}`, 'END:VEVENT']);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FIN-OS//Next30//EN', ...events, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }
  return { collect, timeline, addDays, iso, toICS };
});
