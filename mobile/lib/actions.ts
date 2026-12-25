// Counts "money actions" (planning/goals.md) per ISO week: twin of js/finos-actions.js. Only a count is kept, never amounts or
// text. Nothing is sent unless the 'actions' consent is on and the person is signed in (sync below).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONSENT_KEY, hasConsent, parseConsents } from '@/lib/consents';

export const KEY = 'finos_actions';
export type ActionType = 'transaction' | 'import' | 'budget' | 'goal' | 'plan' | 'move';
const KEEP_WEEKS = 57;
const FIRST_SESSION_MS = 30 * 60 * 1000;

interface Data { born?: number; owner?: string; weeks: Record<string, { n: number; first: boolean }> }

export function isoWeek(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d.getTime() - Date.UTC(year, 0, 1)) / 864e5 + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

async function read(): Promise<Data> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null');
    if (v && typeof v.weeks === 'object' && v.weeks && !Array.isArray(v.weeks)) {
      // a damaged entry (or one from a hand-edited backup) must not break counting
      for (const w of Object.keys(v.weeks)) if (!/^\d{4}-W\d{2}$/.test(w) || !v.weeks[w] || typeof v.weeks[w] !== 'object') delete v.weeks[w];
      return v;
    }
  } catch { /* missing or corrupt: start again */ }
  return { weeks: {} };
}

let queue: Promise<unknown> = Promise.resolve();
/** Visit (no type) or action. Never throws: counting must not break a save. */
function update(type: ActionType | null, now: Date): Promise<void> {
  const run = queue.then(async () => {
    const data = await read();
    if (!(Number(data.born) > 0)) {
      data.born = now.getTime();
      data.weeks[isoWeek(now)] ??= { n: 0, first: false };
    } else if (!type) return;
    if (type) {
      const row = (data.weeks[isoWeek(now)] ??= { n: 0, first: false });
      row.n += 1;
      const born = data.weeks[isoWeek(new Date(data.born!))];
      const since = now.getTime() - data.born!;                  // negative when the clock was set back
      if (born && since >= 0 && since <= FIRST_SESSION_MS) born.first = true;
    }
    for (const w of Object.keys(data.weeks).sort().slice(0, -KEEP_WEEKS)) delete data.weeks[w];
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  }).catch(() => {});
  queue = run;
  return run;
}

export const noteVisit = (now = new Date()) => update(null, now);
export const recordAction = (type: ActionType, now = new Date()) => update(type, now);

export async function actionRows(userId: string) {
  return Object.entries((await read()).weeks).map(([week, r]) => ({
    user_id: userId, iso_week: week, platform: 'app', actions: Number(r.n) || 0, first_session: r.first === true,
  }));
}

let lastSent = '';

/** Upsert the weekly counts, only with a recorded yes. Returns how many rows were sent. */
export async function syncActions(client: { from(t: string): any }, userId: string): Promise<number> {
  try {
    if (!hasConsent(parseConsents(await AsyncStorage.getItem(CONSENT_KEY)), 'actions')) return 0;
    let otherAccount = false;
    const claim = queue.then(async () => {                         // in the queue: an action saved meanwhile is not overwritten
      const stored = await read();
      if (stored.owner === userId) return;
      // another account on this phone starts empty; the first account to sync owns what was counted so far
      otherAccount = !!stored.owner;
      await AsyncStorage.setItem(KEY, JSON.stringify({ born: stored.born, owner: userId, weeks: stored.owner ? {} : stored.weeks }));
    });
    queue = claim.catch(() => {});
    await claim;
    if (otherAccount) return 0;
    const rows = await actionRows(userId);
    const sig = JSON.stringify(rows);
    if (!rows.length || sig === lastSent) return 0;
    const { error } = await client.from('usage_weekly').upsert(rows, { onConflict: 'user_id,iso_week,platform' });
    if (error) return 0;
    lastSent = sig;
    return rows.length;
  } catch { return 0; }
}
