import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tap } from '@/components/ui/Tap';
import { Brand, Fonts, Radii, Spacing } from '@/constants/theme';
import type { SavedScore } from '@/lib/moneyScoreStorage';

/** The Scoreboard: the Money Score is the first thing on Home, on a lime block with one chunky button. Nothing is shown that was not worked out. */
export function ScoreHero({ saved, onPress }: { saved: SavedScore | null; onPress: () => void }) {
  const cta = saved ? 'See my next moves' : 'Get my Money Score';
  return (
    <View style={s.hero}>
      <Text style={s.title}>Your Money Score</Text>
      <View style={s.big} accessible accessibilityLabel={saved ? `${Math.round(saved.score)} out of 100, ${saved.band}` : 'Not worked out yet'}>
        <Text style={s.num} maxFontSizeMultiplier={1.1}>{saved ? String(Math.round(saved.score)) : '?'}</Text>
        <Text style={s.of}>out of 100</Text>
      </View>
      {saved ? (
        <>
          <View style={s.band}><Text style={s.bandTxt}>{saved.band}</Text></View>
          {saved.pillars.length > 0 && (
            <View style={s.meter} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {saved.pillars.map(p => (
                <View key={p.id} style={s.col}><View style={[s.fill, { height: `${Math.max(6, Math.min(100, p.score))}%` }]} /></View>
              ))}
            </View>
          )}
          {saved.top ? <Text style={s.next} numberOfLines={2}>Next: {saved.top.title}</Text> : null}
        </>
      ) : (
        <Text style={s.next}>60 seconds. One number and your next 3 moves.</Text>
      )}
      <Tap accessibilityRole="button" accessibilityLabel={cta} onPress={onPress} haptic="light" style={s.cta}>
        <Text style={s.ctaTxt}>{cta}</Text>
        <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
      </Tap>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { marginHorizontal: Spacing.lg, marginBottom: Spacing.md, backgroundColor: Brand.lime, borderRadius: Radii.xl, padding: Spacing.lg },
  title: { color: Brand.ink, fontSize: 16, fontWeight: '800' },
  big: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  num: { color: Brand.ink, fontSize: 104, lineHeight: 116, fontFamily: Fonts.mono, letterSpacing: -6 },
  of: { color: Brand.ink, fontSize: 15, fontWeight: '800' },
  band: { alignSelf: 'flex-start', backgroundColor: Brand.ink, borderRadius: Radii.full, paddingHorizontal: 14, paddingVertical: 6, marginBottom: Spacing.md },
  bandTxt: { color: Brand.lime, fontSize: 13, fontWeight: '800' },
  meter: { flexDirection: 'row', gap: 6, height: 52, marginBottom: Spacing.md },
  col: { flex: 1, backgroundColor: Brand.track, borderRadius: Radii.sm, overflow: 'hidden', justifyContent: 'flex-end' },
  fill: { width: '100%', backgroundColor: Brand.ink },
  next: { color: Brand.ink, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  cta: { minHeight: 56, marginTop: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Brand.ink, borderRadius: Radii.md, borderBottomWidth: 5, borderBottomColor: Brand.edge },
  ctaTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
