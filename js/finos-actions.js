/**
 * finos-actions.js: counts "money actions" (the North Star, planning/goals.md) per ISO week.
 * Only a type and a count are kept: never amounts, names or text. Counting is on-device;
 * nothing is sent unless the 'actions' consent is on and the person is signed in.
 *
 *   FinosActions.visit()                         → notes the first time the counter ran (so people with no action are counted too)
 *   FinosActions.record(type)                    → true if counted
 *   FinosActions.sync(client, hasConsent)        → upserts weekly counts to usage_weekly
 *   FinosActions.autoSync()                      → the same, by itself, on any page that has the sign-in SDK
 */
(function (root) {
  'use strict';
  const KEY = 'finos_actions';
  const TYPES = ['transaction', 'import', 'budget', 'goal', 'plan', 'move'];
  const KEEP_WEEKS = 57; // 13 months
  const CONSENT_VERSION = 1; // must equal FinosPrivacy.VERSION (tests/actions.test.js)
  const FIRST_SESSION_MS = 30 * 60 * 1000; // an action this soon after the first visit counts as "first session" (activation)

  /** ISO 8601 week, e.g. 2027-W01, from the local calendar date. */
  function isoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const year = d.getUTCFullYear();
    const week = Math.ceil(((d - Date.UTC(year, 0, 1)) / 864e5 + 1) / 7);
    return `${year}-W${String(week).padStart(2, '0')}`;
  }

  function read() {
    try {
      const v = JSON.parse(root.localStorage.getItem(KEY));
      if (v && typeof v.weeks === 'object' && v.weeks && !Array.isArray(v.weeks)) {
        // a damaged entry (or one from a hand-edited backup) must not make a later save throw
        Object.keys(v.weeks).forEach((w) => { if (!/^\d{4}-W\d{2}$/.test(w) || !v.weeks[w] || typeof v.weeks[w] !== 'object') delete v.weeks[w]; });
        return v;
      }
    } catch (e) { /* missing or corrupt: start again */ }
    return { weeks: {} };
  }

  function write(data) {
    Object.keys(data.weeks).sort().slice(0, -KEEP_WEEKS).forEach((w) => delete data.weeks[w]);
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { return false; }
    return true;
  }

  /** The first run writes a zero row for that week; without it, activation would only ever see people who acted. */
  function ensureBorn(data, now) {
    if (Number(data.born) > 0) return false;
    data.born = now.getTime();
    const week = isoWeek(now);
    data.weeks[week] = data.weeks[week] || { n: 0, first: false };
    return true;
  }

  function visit(now = new Date()) {
    const data = read();
    return ensureBorn(data, now) ? write(data) : true;
  }

  function record(type, now = new Date()) {
    if (!TYPES.includes(type)) return false;
    const data = read();
    ensureBorn(data, now);
    const week = isoWeek(now);
    const row = data.weeks[week] || { n: 0, first: false };
    row.n += 1;
    data.weeks[week] = row;
    const since = now.getTime() - data.born;                  // negative when the clock was set back
    if (since >= 0 && since <= FIRST_SESSION_MS) {
      const born = data.weeks[isoWeek(new Date(data.born))];
      if (born) born.first = true;
    }
    return write(data);
  }

  function rows(userId, platform = 'web') {
    return Object.entries(read().weeks).map(([week, r]) => ({
      user_id: userId, iso_week: week, platform, actions: Number(r.n) || 0, first_session: r.first === true,
    }));
  }

  let lastSent = '';

  async function sync(client, hasConsent) {
    if (!hasConsent || !client) return { ok: false, reason: 'no-consent' };
    try {
      const { data } = await client.auth.getSession();
      const userId = data && data.session && data.session.user.id;
      if (!userId) return { ok: false, reason: 'signed-out' };
      const stored = read();
      if (stored.owner && stored.owner !== userId) {
        // another account signed in on this browser: its counts start empty, never inherited
        write({ born: stored.born, owner: userId, weeks: {} });
        return { ok: false, reason: 'new-account' };
      }
      if (!stored.owner) { stored.owner = userId; write(stored); }
      const body = rows(userId);
      if (!body.length) return { ok: false, reason: 'nothing-to-send' };
      const sig = JSON.stringify(body);
      if (sig === lastSent) return { ok: true, sent: 0 };
      const { error } = await client.from('usage_weekly').upsert(body, { onConflict: 'user_id,iso_week,platform' });
      if (error) return { ok: false, reason: 'error' };
      lastSent = sig;
      return { ok: true, sent: body.length };
    } catch (e) { return { ok: false, reason: 'error' }; }
  }

  /** The record FinosPrivacy.consent writes (that module is not on every page). v = FinosPrivacy.VERSION. */
  function consented() {
    try {
      const r = JSON.parse(root.localStorage.getItem('finos_consents')).actions;
      return r.granted === true && r.v === CONSENT_VERSION;
    } catch (e) { return false; }
  }

  function autoSync() {
    const sb = root.FINOS_SB;
    const client = consented() && sb && sb.getClient && sb.getClient();   // no client is created without a yes
    return client ? sync(client, true) : Promise.resolve({ ok: false, reason: 'no-consent' });
  }

  const api = { TYPES, CONSENT_VERSION, isoWeek, visit, record, rows, sync, autoSync, consented, read };
  root.FinosActions = api;
  if (root.document) {
    visit();
    // after `load`, so the sign-in SDK is there; again when the page is left, so the last actions are not held back
    if (root.document.readyState === 'complete') autoSync();
    else root.addEventListener('load', () => autoSync(), { once: true });
    root.document.addEventListener('visibilitychange', () => { if (root.document.visibilityState === 'hidden') autoSync(); });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
