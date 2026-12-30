import { useThemed } from '@/lib/theme';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, TextInput, StyleSheet, ViewStyle } from 'react-native';
import { TouchableOpacity } from '@/components/ui/Tap';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Colors, Spacing, Radii, Type, Typography } from '@/constants/theme';
import { Glass } from '@/components/ui/Glass';
import { Reveal } from '@/components/ui/Reveal';
import { parseTrackerMoney, parseTrackerNumber } from '@/lib/trackerInput';
import { canRenderLoadedTrackerData, getTrackerStorageStatus, subscribeTrackerStorageStatus, type TrackerStorageIssue } from '@/lib/trackerStorageStatus';
import { translate } from '@/lib/i18n';

import { Glyph, IconText, plainText } from '@/components/ui/Glyph';

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const inrShort = (n: number) => {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e7) return `${s}₹${(a / 1e7).toFixed(2)}Cr`;
  if (a >= 1e5) return `${s}₹${(a / 1e5).toFixed(2)}L`;
  if (a >= 1e3) return `${s}₹${(a / 1e3).toFixed(1)}K`;
  return `${s}₹${Math.round(a).toLocaleString('en-IN')}`;
};

export const tierColor = (t: string) =>
  ({ ELITE: Colors.teal, GREAT: Colors.teal, GOOD: Colors.cyan, FAIR: Colors.gold, DANGER: Colors.red } as Record<string, string>)[t] ?? Colors.cyan;

export function TrackerStorageNotice() {
  const [issue, setIssue] = useState<TrackerStorageIssue | null>(getTrackerStorageStatus());
  useEffect(() => subscribeTrackerStorageStatus(setIssue), []);
  if (!issue) return null;
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: 'rgba(255,107,117,0.08)', borderColor: Colors.red, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.md, marginBottom: Spacing.md }}>
      <Text style={{ color: Colors.red, fontSize: 13, lineHeight: 19 }}>{issue.message}</Text>
    </View>
  );
}

const BAR_H = 44;           // the inline nav bar (the notch inset is applied once by the root layout)
const REVEAL_MAX = 10;      // only the first screenful animates in; anything below renders plainly (long lists never stall)

export function TrackerScreen({ title, subtitle, children, scrollRef }: { title: string; subtitle?: string; children: React.ReactNode; scrollRef?: React.RefObject<ScrollView | null> }) {
  const [issue, setIssue] = useState<TrackerStorageIssue | null>(getTrackerStorageStatus());
  useEffect(() => subscribeTrackerStorageStatus(setIssue), []);
  const insets = useSafeAreaInsets();       // the bottom one (home indicator) is applied here
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => { y.value = e.contentOffset.y; });
  // the large title scrolls away; as it leaves, the small one fades into the bar and the bar's hairline appears
  const inlineTitle = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [28, 64], [0, 1], Extrapolation.CLAMP) }));
  const hairline = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [8, 40], [0, 1], Extrapolation.CLAMP) }));
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/dashboard'));

  const body = canRenderLoadedTrackerData(issue)
    ? React.Children.toArray(children).map((c, i) => (i < REVEAL_MAX && React.isValidElement(c) ? <Reveal key={c.key ?? i} index={i + 1}>{c}</Reveal> : c))
    : null;

  const themed = useThemed();   // the two animated layers below are not reached by the theme patch on phones
  return (
    <View style={ui.root}>
      <Animated.ScrollView ref={scrollRef as any} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={[ui.content, { paddingTop: BAR_H + Spacing.sm, paddingBottom: 80 + insets.bottom }]}
        keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
        <Reveal index={0}>
          {/* a heading for screen readers; at large text a long title shrinks (native) or wraps at a word, and is capped at 1.4x, instead of breaking mid-word */}
          <Text accessibilityRole="header" style={[Type.title1, { flexShrink: 1, fontSize: 32, lineHeight: 40, letterSpacing: -0.8 }]} maxFontSizeMultiplier={1.4}>{title}</Text>
          {subtitle ? <Text style={[Typography.caption, { marginTop: 4, marginBottom: Spacing.lg, lineHeight: 17 }]}>{subtitle}</Text> : <View style={{ height: Spacing.lg }} />}
        </Reveal>
        {issue && <TrackerStorageNotice />}
        {body}
      </Animated.ScrollView>

      {/* the nav bar floats over the content on a blurred material, so what scrolls beneath it shows through */}
      <Glass style={ui.bar} intensity={55}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={translate('Back')} style={ui.backBtn} onPress={goBack} hitSlop={8} haptic="selection">
          <Ionicons name="chevron-back" size={22} color={Colors.cyan} />
          <Text style={ui.back}>Back</Text>
        </TouchableOpacity>
        <Animated.Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants" numberOfLines={1} style={[ui.barTitle, { color: themed(Colors.textPrimary) }, inlineTitle]}>{translate(title)}</Animated.Text>
        <View style={{ width: 72 }} />
        <Animated.View pointerEvents="none" style={[ui.hairline, { backgroundColor: themed('rgba(255,255,255,0.18)') }, hairline]} />
      </Glass>
    </View>
  );
}

/** A card that goes somewhere: title, one line of explanation and a chevron, so it reads as tappable (not as another static note). */
export function NavCard({ title, sub, onPress, accent = Colors.cyan, style }: { title: string; sub?: string; onPress: () => void; accent?: string; style?: ViewStyle }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} accessibilityRole="button" accessibilityLabel={sub ? `${plainText(title)}. ${sub}` : plainText(title)}
      style={[ui.navCard, { borderColor: accent + '44' }, style]}>
      <View style={{ flex: 1 }}>
        <IconText text={title} style={ui.navTitle} />
        {sub ? <Text style={ui.navSub}>{sub}</Text> : null}
      </View>
      <Text style={[ui.navChevron, { color: accent }]} accessibilityElementsHidden importantForAccessibility="no">›</Text>
    </TouchableOpacity>
  );
}

export function Card({ children, style, accent }: { children: React.ReactNode; style?: ViewStyle; accent?: string }) {
  return (
    <View style={[ui.card, style]}>
      {accent ? <View style={[ui.cardBar, { backgroundColor: accent }]} /> : null}
      {children}
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={ui.sectionLabel}>{children}</Text>;
}

export function Bar({ pct, color, height = 8 }: { pct: number; color: string; height?: number }) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    <View style={[ui.barTrack, { height }]}>
      <View style={{ width: `${p}%`, height: '100%', backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

export function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={{ flex: 1, minWidth: 0, paddingRight: 4 }}>
      <Text style={ui.statLabel}>{label}</Text>
      <Text style={[ui.statValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

/**
 * ₹ amount field. Edits stay local while typing and are committed once, on blur / submit —
 * so storage and recomputation don't run on every keystroke.
 */
export function MoneyField({
  label, sub, value, onCommit, readOnly, suffix, icon,
}: { label: string; sub?: string; value: number; onCommit?: (n: number) => void; readOnly?: boolean; suffix?: string; icon?: string }) {
  const [text, setText] = useState(value ? String(Math.round(value * 100) / 100) : '');
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastValue = useRef(value);

  // Follow external changes (other screens, reloads) unless the user is mid-edit
  useEffect(() => {
    if (!focused && value !== lastValue.current) {
      lastValue.current = value;
      setText(value ? String(Math.round(value * 100) / 100) : '');
      setError(null);
    }
  }, [value, focused]);

  const commit = () => {
    setFocused(false);
    const parsed = parseTrackerMoney(text);
    if (!parsed.ok) { setError(parsed.error); return; }
    setError(null);
    setText(parsed.value ? String(parsed.value) : '');
    if (parsed.value !== value) onCommit?.(parsed.value);
  };

  return (
    <View style={ui.fieldRow}>
      {icon ? <View style={ui.fieldIcon}><Glyph icon={icon} size={18} color={Colors.textMuted} /></View> : null}
      <View style={{ flex: 1, paddingRight: Spacing.sm }}>
        <Text style={ui.fieldLabel}>{label}</Text>
        {sub ? <Text style={ui.fieldSub}>{sub}</Text> : null}
      </View>
      {readOnly ? (
        <Text style={ui.readOnlyValue}>{value > 0 ? inr(value) : '—'}</Text>
      ) : (
        <View style={[ui.inputWrap, focused && { borderColor: Colors.cyan }, error && { borderColor: Colors.red }]}>
          <Text style={ui.rupee}>₹</Text>
          <TextInput
            style={ui.input}
            value={text}
            onChangeText={setText}
            onFocus={() => setFocused(true)}
            onBlur={commit}
            onSubmitEditing={commit}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={Colors.textDim}
            selectTextOnFocus
            accessibilityLabel={label}
          />
          {suffix ? <Text style={ui.suffix}>{suffix}</Text> : null}
        </View>
      )}
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: Colors.red, fontSize: 11, marginTop: 4, textAlign: 'right' }}>{error}</Text> : null}
    </View>
  );
}

export const ui = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: 80 },   // the notch inset is applied once by the root layout
  header: { marginBottom: Spacing.xs },
  back: { color: Colors.cyan, fontSize: 16, fontWeight: '500' },
  backBtn: { minHeight: 44, minWidth: 72, flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, height: BAR_H, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm, zIndex: 10 },
  barTitle: { ...Type.headline, flex: 1, textAlign: 'center' },
  hairline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.18)' },
  card: { backgroundColor: Colors.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md, overflow: 'hidden' },
  navCard: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: Radii.lg, borderWidth: 1, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, marginBottom: Spacing.md },
  navTitle: { ...Typography.body, fontWeight: '700', marginBottom: 2 },
  navSub: { ...Typography.caption, lineHeight: 18 },
  navChevron: { fontSize: 28, lineHeight: 30, fontWeight: '300' },
  cardBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 4 },
  sectionLabel: { ...Typography.h3, letterSpacing: -0.3, marginTop: Spacing.md, marginBottom: Spacing.sm },
  barTrack: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' },
  statLabel: { ...Typography.caption, marginBottom: 2 },
  statValue: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  fieldRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm + 2, borderBottomWidth: 1, borderBottomColor: Colors.border },
  fieldIcon: { fontSize: 18, marginRight: Spacing.sm, minWidth: 24, flexShrink: 0, textAlign: 'center' },
  fieldLabel: { ...Typography.body, fontWeight: '600' },
  fieldSub: { ...Typography.caption, marginTop: 2 },
  inputWrap: { minHeight: 44, flexDirection: 'row', alignItems: 'center', width: 138, backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.borderMed, borderRadius: Radii.md, paddingHorizontal: 10 },
  rupee: { color: Colors.textMuted, fontSize: 14, marginRight: 4 },
  // minWidth 0: on the web an <input> will not shrink below its default width, so a long figure was cut off at the right edge of the box
  input: { flex: 1, minWidth: 0, minHeight: 44, color: Colors.textPrimary, fontSize: 14, paddingVertical: 9, textAlign: 'right' },
  suffix: { color: Colors.textMuted, fontSize: 11, marginLeft: 4 },
  readOnlyValue: { color: Colors.textMuted, fontSize: 14, fontWeight: '700' },
});

/** Plain number field (age, percentages…). Invalid and out-of-range input is left visible and not saved. */
export function NumberField({ label, sub, value, onCommit, suffix, min = 0, max, icon }: {
  label: string; sub?: string; value: number; onCommit: (n: number) => void; suffix?: string; min?: number; max?: number; icon?: string;
}) {
  const [text, setText] = useState(value ? String(value) : '');
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastValue = useRef(value);
  useEffect(() => {
    if (!focused && value !== lastValue.current) {
      lastValue.current = value;
      setText(value ? String(value) : '');
      setError(null);
    }
  }, [value, focused]);
  const commit = () => {
    setFocused(false);
    const parsed = parseTrackerNumber(text, min, max);
    if (!parsed.ok) { setError(parsed.error); return; }
    setError(null);
    setText(String(parsed.value));
    if (parsed.value !== value) onCommit(parsed.value);
  };
  return (
    <View style={ui.fieldRow}>
      {icon ? <View style={ui.fieldIcon}><Glyph icon={icon} size={18} color={Colors.textMuted} /></View> : null}
      <View style={{ flex: 1, paddingRight: Spacing.sm }}>
        <Text style={ui.fieldLabel}>{label}</Text>
        {sub ? <Text style={ui.fieldSub}>{sub}</Text> : null}
      </View>
      <View style={[ui.inputWrap, { width: 110 }, focused && { borderColor: Colors.cyan }, error && { borderColor: Colors.red }]}>
        <TextInput style={ui.input} value={text} onChangeText={setText} onFocus={() => setFocused(true)} onBlur={commit} onSubmitEditing={commit}
          keyboardType="decimal-pad" placeholder="0" placeholderTextColor={Colors.textDim} selectTextOnFocus accessibilityLabel={label} />
        {suffix ? <Text style={ui.suffix}>{suffix}</Text> : null}
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: Colors.red, fontSize: 11, marginTop: 4, textAlign: 'right' }}>{error}</Text> : null}
    </View>
  );
}

/** Text field with validation (e.g. dates). Invalid input shows the message and is NOT saved. */
export function TextField({ label, sub, value, onCommit, placeholder, validate, icon }: {
  label: string; sub?: string; value: string; onCommit: (s: string) => void; placeholder?: string; validate?: (s: string) => string | null; icon?: string;
}) {
  const [text, setText] = useState(value);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Follow external changes only. (Depending on `focused` here would wipe the error message the moment the field loses focus.)
  useEffect(() => { setText(value); setError(null); }, [value]);
  const commit = () => {
    setFocused(false);
    const t = text.trim();
    const err = validate ? validate(t) : null;
    if (err) { setError(err); return; }
    setError(null);
    if (t !== value) onCommit(t);
  };
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: Colors.border }}>
      <View style={[ui.fieldRow, { borderBottomWidth: 0 }]}>
        {icon ? <View style={ui.fieldIcon}><Glyph icon={icon} size={18} color={Colors.textMuted} /></View> : null}
        <View style={{ flex: 1, paddingRight: Spacing.sm }}>
          <Text style={ui.fieldLabel}>{label}</Text>
          {sub ? <Text style={ui.fieldSub}>{sub}</Text> : null}
        </View>
        <View style={[ui.inputWrap, { width: 138 }, focused && { borderColor: Colors.cyan }, error ? { borderColor: Colors.red } : null]}>
          <TextInput style={ui.input} value={text} onChangeText={setText} onFocus={() => setFocused(true)} onBlur={commit} onSubmitEditing={commit}
            placeholder={placeholder} placeholderTextColor={Colors.textDim} autoCapitalize="none" autoCorrect={false} accessibilityLabel={label} />
        </View>
      </View>
      {error ? <Text style={{ color: Colors.red, fontSize: 12, paddingBottom: 8, textAlign: 'right' }} accessibilityLiveRegion="polite">{error}</Text> : null}
    </View>
  );
}
