// The person's appearance choice (system / dark / light) and the patch that makes every screen follow it.
// Screens are written against the dark palette; in light mode the core components map the colours they are about to draw.
import { createContext, createElement, useContext, useSyncExternalStore } from 'react';
import { Appearance, Platform, StyleSheet, View, Text, TextInput, ScrollView, TouchableOpacity, Pressable, ActivityIndicator, Switch, RefreshControl, KeyboardAvoidingView, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLOR_KEYS, lightColor, lightStyle } from '@/lib/themeCore';

export type ThemeChoice = 'system' | 'dark' | 'light';
export type ThemeMode = 'dark' | 'light';
export const THEME_KEY = 'finos_theme_mobile';

let choice: ThemeChoice = 'dark';
let mode: ThemeMode = 'dark';
const listeners = new Set<() => void>();

const systemMode = (): ThemeMode => (Appearance.getColorScheme() === 'light' ? 'light' : 'dark');
const resolve = (c: ThemeChoice): ThemeMode => (c === 'system' ? systemMode() : c);
function apply(c: ThemeChoice) {
  choice = c;
  const next = resolve(c);
  if (next !== mode) { mode = next; listeners.forEach(l => l()); }
}
Appearance.addChangeListener(() => { if (choice === 'system') apply('system'); });

export const getThemeChoice = () => choice;
export const getMode = (): ThemeMode => mode;
export function useMode(): ThemeMode { return useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => mode, () => mode); }

export async function loadTheme(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(THEME_KEY);
    if (raw === 'system' || raw === 'dark' || raw === 'light') apply(raw);
  } catch { /* keep dark */ }
}
export async function setThemeChoice(c: ThemeChoice): Promise<void> {
  apply(c);
  try { await AsyncStorage.setItem(THEME_KEY, c); } catch { /* not remembered */ }
}

/** For the few places that draw colours outside a core component (SVG, gradients, status bar). Dark values pass through unchanged. */
export function useThemed(): (c: string) => string {
  const m = useMode();
  return (c: string) => (m === 'light' ? lightColor(c) : c);
}
export const themedColors = (arr: readonly string[], m: ThemeMode = mode): string[] => (m === 'light' ? arr.map(c => lightColor(c)) : [...arr]);

// ── the patch ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const PROP_COLORS = ['placeholderTextColor', 'selectionColor', 'underlineColorAndroid', 'tintColor', 'color', 'underlayColor', 'thumbColor', 'activeThumbColor', 'ios_backgroundColor'];
let installed = false;

function themeStyle(style: any): any {
  if (style == null) return style;
  if (typeof style === 'function') return (...a: any[]) => themeStyle(style(...a));
  return lightStyle(StyleSheet.flatten(style) as any);
}

function themeProps(props: any): any {
  if (props == null) return props;
  let out: any = null;
  const set = (k: string, v: any) => { if (!out) out = { ...props }; out[k] = v; };
  for (const k of ['style', 'contentContainerStyle', 'columnWrapperStyle', 'indicatorStyle']) {
    if (props[k] != null && k !== 'indicatorStyle') { const m = themeStyle(props[k]); if (m !== props[k]) set(k, m); }
  }
  for (const k of PROP_COLORS) {
    const v = props[k];
    if (typeof v === 'string') { const m = lightColor(v); if (m !== v) set(k, m); }
  }
  if (props.trackColor && typeof props.trackColor === 'object') {
    const t: any = {}; let changed = false;
    for (const k of Object.keys(props.trackColor)) { const v = props.trackColor[k]; const m = typeof v === 'string' ? lightColor(v) : v; t[k] = m; if (m !== v) changed = true; }
    if (changed) set('trackColor', t);
  }
  if (Array.isArray(props.colors)) {
    const m = props.colors.map((c: any) => (typeof c === 'string' ? lightColor(c) : c));
    set('colors', m);
  }
  return out ?? props;
}

/** Text grows with the person's system font size up to twice its size (WCAG asks for 200%); beyond that fixed-size cards would clip. */
export const MAX_FONT_SCALE = 2;

/** Every touchable is at least 44 x 44: Apple's guideline, and 24 dp above WCAG 2.2 AA. The size is set here once instead of on 56 screens, so a
 *  new button cannot forget it. Overlays (absolute-positioned backdrops), controls the author hid from assistive technology and styles that
 *  already ask for 44 or more are left alone. */
const MIN_TARGET = 44;
function withTouchTarget(props: any): any {
  if (!props || props.accessible === false || props.importantForAccessibility === 'no' || typeof props.style === 'function') return props;
  const st: any = StyleSheet.flatten(props.style) ?? {};
  if (st.position === 'absolute') return props;
  const extra: any = {};
  if ((st.minHeight == null || st.minHeight < MIN_TARGET) && (typeof st.height !== 'number' || st.height < MIN_TARGET)) extra.minHeight = MIN_TARGET;
  if ((st.minWidth == null || st.minWidth < MIN_TARGET) && (typeof st.width !== 'number' || st.width < MIN_TARGET) && st.flex == null && st.flexGrow == null) extra.minWidth = MIN_TARGET;   // icon buttons and short chips; anything that stretches is already wide
  if (!extra.minHeight && !extra.minWidth) return props;
  // A small control that is made taller than its content keeps that content in the middle (a column container would put it at the top).
  // Padded cards and rows (padding >= 12) are laid out by their author and are left exactly as written.
  const pad = Math.max(Number(st.padding) || 0, Number(st.paddingVertical) || 0, ((Number(st.paddingTop) || 0) + (Number(st.paddingBottom) || 0)) / 2);
  if (pad < 12) {
    const row = st.flexDirection === 'row' || st.flexDirection === 'row-reverse';
    if (!row && st.justifyContent == null) extra.justifyContent = 'center';
    if (row && st.alignItems == null) extra.alignItems = 'center';
  }
  return { ...props, style: [props.style, extra] };
}

/** Single-line text fields are at least 44 px tall (multi-line ones grow past it anyway). */
function withInputHeight(props: any): any {
  if (!props || props.multiline) return props;
  const st: any = StyleSheet.flatten(props.style) ?? {};
  if ((st.minHeight != null && st.minHeight >= MIN_TARGET) || (typeof st.height === 'number' && st.height >= MIN_TARGET)) return props;
  return { ...props, style: [props.style, { minHeight: MIN_TARGET }] };
}

/** Manrope is one file per weight, so the weight picks the file. Text that sets neither size nor weight (a nested span) inherits its parent. */
const FAMILY: Record<string, string> = { '600': 'Manrope_600SemiBold', '700': 'Manrope_700Bold', bold: 'Manrope_700Bold', '800': 'Manrope_800ExtraBold', '900': 'Manrope_800ExtraBold' };
let fontsReady = false;
export function setFontsReady(v: boolean) { fontsReady = v; }
function withFont(props: any): any {
  if (!fontsReady || !props || typeof props.style === 'function') return props;
  const st: any = StyleSheet.flatten(props.style) ?? {};
  if (st.fontFamily && st.fontFamily !== 'monospace') return props;
  if (st.fontSize == null && st.fontWeight == null) return props;
  const fontFamily = st.fontFamily === 'monospace' ? 'JetBrainsMono_700Bold' : FAMILY[String(st.fontWeight)] ?? 'Manrope_500Medium';
  return { ...props, style: [props.style, { fontFamily, fontWeight: 'normal' }] };
}

/** Screens drawn on their own dark stage (reels) stay dark in light mode: wrap them in `<DarkOnly.Provider value>`. */
export const DarkOnly = createContext(false);
export function useDrawMode(): ThemeMode { const m = useMode(); return useContext(DarkOnly) ? 'dark' : m; }

function adjust(props: any, mode: ThemeMode, capFont: boolean, touch: boolean | 'input'): any {
  let p = mode === 'light' ? themeProps(props) : props;
  if (capFont && p && p.maxFontSizeMultiplier == null) p = { ...p, maxFontSizeMultiplier: MAX_FONT_SCALE };
  if (capFont) p = withFont(p);
  if (touch === true) p = withTouchTarget(p); else if (touch === 'input') p = withInputHeight(p);
  return p;
}

function wrap(component: any, capFont = false, touch: boolean | 'input' = false) {
  if (!component) return false;
  const target = typeof component.render === 'function' ? component : component.type && typeof component.type.render === 'function' ? component.type : null;
  if (!target) return false;
  if (target.__finosThemed) return true;
  const orig = target.render;
  target.render = function (props: any, ref: any) {
    const m = useDrawMode();                              // every wrapped component redraws when the choice changes: no screen reload
    return orig.call(this, adjust(props, m, capFont, touch), ref);
  };
  target.__finosThemed = true;
  return true;
}

// On a phone React Native 0.86 ships these as plain function components with no `.render` to wrap (see i18nPatch.ts),
// so the export on the `react-native` object is replaced instead. `ref` is an ordinary prop in React 19 and passes through.
function wrapNative(name: string, capFont: boolean, touch: boolean | 'input') {
  const RN: any = require('react-native');
  const Orig: any = RN[name];
  if (!Orig || Orig.__finosThemed) return;
  const Wrapped: any = (props: any) => createElement(Orig, adjust(props, useDrawMode(), capFont, touch));
  Object.assign(Wrapped, Orig);                           // keep statics such as TextInput.State
  Wrapped.displayName = Orig.displayName ?? name;
  Wrapped.__finosThemed = true;
  Object.defineProperty(RN, name, { configurable: true, enumerable: true, get: () => Wrapped });
}

export function installThemePatch() {
  if (installed) return;
  installed = true;
  const list: [string, any, boolean, boolean | 'input'][] = [
    ['View', View, false, false], ['Text', Text, true, false], ['TextInput', TextInput, true, 'input'], ['ScrollView', ScrollView, false, false],
    ['TouchableOpacity', TouchableOpacity, false, true], ['Pressable', Pressable, false, true], ['ActivityIndicator', ActivityIndicator, false, false],
    ['Switch', Switch, false, false], ['RefreshControl', RefreshControl, false, false], ['KeyboardAvoidingView', KeyboardAvoidingView, false, false], ['FlatList', FlatList, false, false],
  ];
  for (const [name, c, cap, touch] of list) {
    // a component that cannot be wrapped keeps the dark palette
    try { if (!wrap(c, cap, touch) && Platform.OS !== 'web') wrapNative(name, cap, touch); } catch { /* leave it as React Native ships it */ }
  }
}
void COLOR_KEYS;
