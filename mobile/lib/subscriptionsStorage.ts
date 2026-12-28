import AsyncStorage from '@react-native-async-storage/async-storage';
import { asList, keepIfUnreadable } from '@/lib/safeStore';
import { SUBSCRIPTIONS_KEY, normalize, normalizeAll, summarize, localToday, type Subscription } from '@/lib/subscriptions';

// Same key and shape as the website (js/finos-subscriptions.js), so a list built on either side is readable on the other.
// The website also writes two derived totals for the rest of FIN·OS; we keep them in step.
const MONTHLY_KEY = 'finos_subscriptions_monthly';
const ANNUAL_KEY = 'finos_subscriptions_annual';

// Read-modify-write on one key — serialise so two quick taps can't lose a change.
let chain: Promise<unknown> = Promise.resolve();
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

/** Strict read for writers: throws only when storage itself fails, so nothing is written on a read that did not happen. */
async function readStrict(): Promise<Subscription[]> {
  return normalizeAll(asList(await AsyncStorage.getItem(SUBSCRIPTIONS_KEY)));
}

export async function loadSubscriptions(): Promise<Subscription[]> {
  try { return await readStrict(); } catch { return []; }
}

async function writeAll(list: Subscription[]) {
  const clean = normalizeAll(list);
  const sum = summarize(clean, localToday());
  await keepIfUnreadable(SUBSCRIPTIONS_KEY, 'array');
  await AsyncStorage.multiSet([
    [SUBSCRIPTIONS_KEY, JSON.stringify(clean)],
    [MONTHLY_KEY, JSON.stringify(Math.round(sum.monthly))],
    [ANNUAL_KEY, JSON.stringify(Math.round(sum.annual))],
  ]);
}

/** Re-derive the two totals other modules read, from the list as it is now (e.g. after a tracker sync pulled a new list). */
export function refreshSubscriptionTotals(): Promise<void> {
  return exclusive(async () => {
    const list = await loadSubscriptions();
    const sum = summarize(list, localToday());
    await AsyncStorage.multiSet([
      [MONTHLY_KEY, JSON.stringify(Math.round(sum.monthly))],
      [ANNUAL_KEY, JSON.stringify(Math.round(sum.annual))],
    ]);
  });
}

export type SubscriptionInput = Omit<Subscription, 'id'>;

/** Returns the saved record, or null if the input is not a valid subscription. */
export function addSubscription(input: SubscriptionInput): Promise<Subscription | null> {
  return exclusive(async () => {
    const rec = normalize(input);
    if (!rec) return null;
    await writeAll([...(await readStrict()), rec]);
    return rec;
  });
}

export function updateSubscription(id: string, patch: Partial<SubscriptionInput>): Promise<boolean> {
  return exclusive(async () => {
    const list = await readStrict();
    const i = list.findIndex(s => s.id === id);
    if (i < 0) return false;
    const next = normalize({ ...list[i], ...patch, id });
    if (!next) return false;
    list[i] = next;
    await writeAll(list);
    return true;
  });
}

/** The record that was taken out and where it sat, so a delete can be undone. */
export interface RemovedSubscription { record: Subscription; index: number }

export function removeSubscription(id: string): Promise<RemovedSubscription | null> {
  return exclusive(async () => {
    const list = await readStrict();
    const index = list.findIndex(s => s.id === id);
    if (index < 0) return null;
    const [record] = list.splice(index, 1);
    await writeAll(list);
    return { record, index };
  });
}

export function restoreSubscription({ record, index }: RemovedSubscription): Promise<void> {
  return exclusive(async () => {
    const list = await readStrict();
    if (list.some(s => s.id === record.id)) return;
    list.splice(Math.min(index, list.length), 0, record);
    await writeAll(list);
  });
}
