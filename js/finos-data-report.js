/* A plain-text report of what is saved on this device, grouped by category, for reading (restoring still uses the JSON export). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosDataReport = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const GROUPS = [
    ['Budget and spending', /budget|expense|txn|transaction|rule|sub(scription)?s?\b|leak/i],
    ['Investments', /portfolio|sip|mf|fd|ppf|epf|nps|gold|crypto|dividend|trade|stock|net_worth/i],
    ['Goals and score', /goal|score|health|fire/i],
    ['Tax and insurance', /tax|insur|cover/i],
    ['Profile', /profile|dna|name|city|income|age|stage|dependents/i],
    ['Arya', /arya|chat|memory/i],
  ];
  const SECRET = /token|secret|password|passcode|vault|api[_-]?key/i;
  const groupOf = (key) => (GROUPS.find(([, re]) => re.test(key.replace(/[_-]/g, ' ')) || re.test(key)) || ['Other'])[0];
  const flat = (v) => (v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${k}: ${x && typeof x === 'object' ? JSON.stringify(x) : x}`).join('; ') : String(v));
  const cut = (s) => (s.length > 300 ? `${s.slice(0, 300)}…` : s);

  /* "finos_fd_portfolio" reads as "FD portfolio" */
  const SHORT = /\b(fd|ppf|epf|nps|sip|mf|dna|fire|emi|ca)\b/gi;
  const label = (key) => {
    if (!/^finos[_-]/i.test(key)) return key;
    const words = key.replace(/^finos[_-]/i, '').replace(/[_-]+/g, ' ').trim().replace(SHORT, (w) => w.toUpperCase());
    return words ? words[0].toUpperCase() + words.slice(1) : key;
  };

  function report(data, when) {
    const groups = new Map();
    Object.keys(data || {}).sort().forEach((key) => {
      if (SECRET.test(key)) return;
      let value = data[key];
      if (typeof value === 'string') { try { value = JSON.parse(value); } catch (_) { /* plain text */ } }
      const lines = Array.isArray(value)
        ? [`${label(key)} (${value.length} entries)`, ...value.slice(0, 50).map((x) => `  - ${cut(flat(x))}`), ...(value.length > 50 ? [`  … ${value.length - 50} more`] : [])]
        : [`${label(key)}: ${cut(flat(value))}`];
      const g = groupOf(key);
      groups.set(g, (groups.get(g) || []).concat(lines));
    });
    const order = [...GROUPS.map(([g]) => g), 'Other'].filter((g) => groups.has(g));
    return [`FIN-OS data saved on this device, ${when}`, 'This report is for reading. To restore, use the JSON export. Keys and passwords are left out.', '',
      ...(order.length ? order.flatMap((g) => [`== ${g} ==`, ...groups.get(g), '']) : ['Nothing is saved.'])].join('\n');
  }

  return { report, groupOf };
});
