import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { TouchableOpacity } from '@/components/ui/Tap';
import { inr } from '@/components/TrackerUI';
import { CATEGORIES, checkSplits, type SplitPart } from '@/lib/budget';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

/** Split one bill across categories. `onSave(null)` removes the split. */
export function SplitEditor({ total, category, initial, onSave }: {
  total: number; category: string; initial?: SplitPart[]; onSave: (parts: SplitPart[] | null) => void;
}) {
  const start = () => (initial ?? [{ category, amount: total }, { category: CATEGORIES.find(c => c !== category)!, amount: 0 }])
    .map(p => ({ category: p.category as string, amount: p.amount ? String(p.amount) : '' }));
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(start);
  const [picking, setPicking] = useState<number | null>(null);
  const c = checkSplits(total, rows);
  const patch = (i: number, v: Partial<{ category: string; amount: string }>) => setRows(rs => rs.map((r, n) => (n === i ? { ...r, ...v } : r)));

  if (!open) {
    return (
      <TouchableOpacity accessibilityRole="button" style={s.link} onPress={() => { setRows(start()); setOpen(true); }}>
        <Text style={s.linkTxt}>{initial ? 'Edit the split' : 'Split this bill'}</Text>
      </TouchableOpacity>
    );
  }
  return (
    <View style={s.box}>
      {rows.map((r, i) => (
        <View key={i}>
          <View style={s.row}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Category of part ${i + 1}: ${r.category}`} accessibilityState={{ expanded: picking === i }}
              style={s.cat} onPress={() => setPicking(picking === i ? null : i)}>
              <Text style={s.catTxt}>{r.category}</Text>
            </TouchableOpacity>
            <TextInput style={s.input} value={r.amount} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={Colors.textDim}
              onChangeText={t => patch(i, { amount: t.replace(/[^0-9.]/g, '') })} accessibilityLabel={`Amount of part ${i + 1}`} />
          </View>
          {picking === i && (
            <View style={s.chips}>
              {CATEGORIES.map(name => (
                <TouchableOpacity key={name} accessibilityRole="button" accessibilityState={{ selected: r.category === name }}
                  style={[s.chip, r.category === name && s.chipOn]} onPress={() => { patch(i, { category: name }); setPicking(null); }}>
                  <Text style={s.catTxt}>{name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      ))}
      <Text style={[Typography.caption, c.left !== 0 && { color: Colors.gold }]} accessibilityLiveRegion="polite">
        {c.left === 0 ? (c.error ?? 'The parts add up to the bill.') : c.left > 0 ? `${inr(c.left)} still to place` : `${inr(-c.left)} over the bill`}
      </Text>
      <View style={s.actions}>
        {rows.length < 6 && (
          <TouchableOpacity accessibilityRole="button" style={s.link} onPress={() => setRows(rs => [...rs, { category: 'Other', amount: c.left > 0 ? String(c.left) : '' }])}>
            <Text style={s.linkTxt}>Add a part</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !c.parts }} disabled={!c.parts} style={[s.link, !c.parts && { opacity: 0.4 }]} onPress={() => { onSave(c.parts); setOpen(false); }}>
          <Text style={s.linkTxt}>Save split</Text>
        </TouchableOpacity>
        {initial && (
          <TouchableOpacity accessibilityRole="button" style={s.link} onPress={() => { onSave(null); setOpen(false); }}>
            <Text style={[s.linkTxt, { color: Colors.red }]}>Remove split</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity accessibilityRole="button" style={s.link} onPress={() => setOpen(false)}>
          <Text style={[s.linkTxt, { color: Colors.textMuted }]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { marginTop: Spacing.md, gap: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
  cat: { flex: 1, minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: Colors.borderMed, borderRadius: Radii.md, paddingHorizontal: Spacing.md },
  catTxt: { fontSize: 12, color: Colors.textPrimary, fontWeight: '600' },
  input: { width: 110, minHeight: 44, backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.borderMed, borderRadius: Radii.md, paddingHorizontal: Spacing.md, color: Colors.textPrimary, textAlign: 'right' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.sm },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: Colors.borderMed, borderRadius: Radii.full, paddingHorizontal: Spacing.md },
  chipOn: { borderColor: Colors.cyan },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.lg },
  link: { minHeight: 44, justifyContent: 'center' },
  linkTxt: { color: Colors.cyan, fontWeight: '800', fontSize: 13 },
});
