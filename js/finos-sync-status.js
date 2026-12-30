/* Cloud sync at a glance, and a way back when the cloud copy replaced this device's version. Reads what finos-tracker-sync
   recorded; mounts on #sync-status. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FinosSyncStatus = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const META = 'finos_tracker_sync_meta';

  function ago(then, now) {
    const min = Math.floor((now - then) / 60000);
    if (!(then > 0) || min < 0) return 'never on this device';
    if (min < 1) return 'just now';
    if (min < 60) return `${min} minute${min === 1 ? '' : 's'} ago`;
    if (min < 1440) return `${Math.floor(min / 60)} hour${min < 120 ? '' : 's'} ago`;
    return `${Math.floor(min / 1440)} day${min < 2880 ? '' : 's'} ago`;
  }
  /* the newest replaced version of each key is the one worth offering */
  const replaced = (meta) => [...new Map(((meta && meta.conflicts) || []).filter((c) => c && c.kind === 'cloud-won' && typeof c.lost === 'string').map((c) => [c.key, c])).values()];
  function restore(store, key) {
    const meta = JSON.parse(store.getItem(META) || '{}'), entry = replaced(meta).find((c) => c.key === key);
    if (!entry) return false;
    store.setItem(key, entry.lost);
    meta.conflicts = meta.conflicts.filter((c) => c.key !== key);
    store.setItem(META, JSON.stringify(meta));
    return true;
  }

  /* "Keep the cloud copy": forget this device's replaced version of one key. The data itself is not touched. */
  function dismiss(store, key) {
    const meta = JSON.parse(store.getItem(META) || '{}');
    meta.conflicts = ((meta && meta.conflicts) || []).filter((c) => !c || c.key !== key);
    store.setItem(META, JSON.stringify(meta));
  }

  const doc = root.document;
  if (!doc) return { ago, replaced, restore, dismiss };
  function render(message) {
    const box = doc.getElementById('sync-status');
    if (!box) return;
    let meta = {};
    try { meta = JSON.parse(root.localStorage.getItem(META) || '{}') || {}; } catch (_) { /* unreadable: treated as never synced */ }
    box.textContent = '';
    box.appendChild(Object.assign(doc.createElement('p'), { textContent: `Cloud sync: last synced ${ago(meta.lastSyncAt, Date.now())}.` }));
    if (message) box.appendChild(Object.assign(doc.createElement('p'), { textContent: message })).setAttribute('role', 'status');
    replaced(meta).forEach((c) => {
      const row = box.appendChild(doc.createElement('div'));
      row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;';
      row.appendChild(Object.assign(doc.createElement('span'), { textContent: `The cloud copy replaced "${c.key.replace(/^finos_/, '').replace(/_/g, ' ')}" from this device.` }));
      const mine = row.appendChild(Object.assign(doc.createElement('button'), { type: 'button', className: 'btn-outline', textContent: 'Use my version' }));
      mine.style.minHeight = '44px';
      mine.addEventListener('click', () => {
        if (!root.confirm('Replace the current value with the version this device had? The next sync sends it to the cloud.')) return;
        let ok = false;
        try { ok = restore(root.localStorage, c.key); } catch (_) { ok = false; }
        render(ok ? 'Your version is back.' : 'Could not restore it: browser storage is full or blocked.');
      });
      const theirs = row.appendChild(Object.assign(doc.createElement('button'), { type: 'button', className: 'btn-outline', textContent: 'Keep cloud copy' }));
      theirs.style.minHeight = '44px';
      theirs.addEventListener('click', () => {
        if (!root.confirm("Keep the cloud copy? This device's older version is then discarded for good.")) return;
        try { dismiss(root.localStorage, c.key); render('Kept the cloud copy.'); } catch (_) { render('Could not save that: browser storage is full or blocked.'); }
      });
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => render()); else render();
  return { ago, replaced, restore, dismiss };
});
