/* Restore preview (IDEA-031): per data type, how much is on this device and in the backup, with the newest date on each side. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FinosBackupCompare = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function read(value) {
    let v = value;
    if (typeof v === 'string') { try { v = JSON.parse(v); } catch (_) { return null; } }
    return Array.isArray(v) ? v : null;            // only lists have a meaningful "how many"
  }
  function newest(list) {
    let best = '';
    list.forEach((x) => {
      const raw = x && (x.date || x.added_at || x.addedAt || x.createdAt);
      if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}/.test(raw) && raw.slice(0, 10) > best) best = raw.slice(0, 10);
    });
    return best;
  }
  function compare(here, file) {
    const a = here || {}, b = file || {};
    return Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort().map((key) => {
      const l = read(a[key]), r = read(b[key]);
      if (!l && !r) return null;
      return { key, name: key.replace(/^finos[_-]/i, '').replace(/_v\d+$/, '').replace(/[_-]+/g, ' '), here: l ? l.length : 0, file: r ? r.length : 0,
        hereNewest: l ? newest(l) : '', fileNewest: r ? newest(r) : '', inFile: Object.prototype.hasOwnProperty.call(b, key) };
    }).filter((row) => row && (row.here || row.file));
  }
  function describe(rows) {
    const side = (n, d) => n + (d ? ' (newest ' + d + ')' : '');
    const lines = rows.filter((r) => r.inFile).slice(0, 15).map((r) => '• ' + r.name + ': ' + side(r.here, r.hereNewest) + ' here, ' + side(r.file, r.fileNewest) + ' in file');
    const more = rows.filter((r) => r.inFile).length - lines.length;
    return (lines.length ? lines.join('\n') : 'The file holds no lists, only settings.') + (more > 0 ? '\n…and ' + more + ' more' : '') + '\n\nRestore only adds what this device does not have yet. What is already here is kept. Continue?';
  }
  return { compare, describe };
});
