// The on / off choice for hiding rupee figures on screen. Only what is drawn changes; stored data and sums do not.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { maskAmounts } from '@/lib/maskAmounts';

export const HIDE_KEY = 'finos_hide_amounts';
let hidden = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());

export const amountsHidden = () => hidden;
export const useAmountsHidden = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, amountsHidden, amountsHidden);

/** For text drawn outside <Text> (SVG chart labels). */
export const useMask = () => { const on = useAmountsHidden(); return (t: string) => (on ? maskAmounts(t) : t); };

export async function loadHideAmounts(): Promise<void> {
  try { hidden = (await AsyncStorage.getItem(HIDE_KEY)) === '1'; emit(); } catch { /* unreadable: show amounts */ }
}
export async function setHideAmounts(on: boolean): Promise<void> {
  hidden = on; emit();
  try { await AsyncStorage.setItem(HIDE_KEY, on ? '1' : '0'); } catch { /* the choice still holds until the app closes */ }
}
