import React, { useCallback, useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { TouchableOpacity } from '@/components/ui/Tap';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TrackerScreen, Card } from '@/components/TrackerUI';
import { CalcField, Collapsible, Bullet } from '@/components/CalcUI';
import { EMPTY_PROFILE, USED_FOR, completeness, validate, type Profile } from '@/lib/profile';
import { loadProfile, saveProfile } from '@/lib/profileStorage';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useToast } from '@/components/ui/Toast';

const WEB_RANGES: Record<string, string> = { '0-25k': 'up to ₹25,000', '25k-1L': '₹25,000 to ₹1 lakh', '1L-2.5L': '₹1 lakh to ₹2.5 lakh', '2.5L+': 'over ₹2.5 lakh' };

export default function ProfileScreen() {
  const toast = useToast();
  const [p, setP] = useState<Profile>(EMPTY_PROFILE);
  const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>({});
  const [saved, setSaved] = useState(false);

  const [range, setRange] = useState('');   // the website's income range (arrives by sync or backup); shown, never turned into a figure
  useFocusEffect(useCallback(() => {
    loadProfile().then(x => { setP(x); setSaved(false); });
    AsyncStorage.getItem('finos_income').then(v => setRange(WEB_RANGES[v ?? ''] ?? '')).catch(() => {});
  }, []));
  const set = (k: keyof Profile) => (v: string) => { setP(prev => ({ ...prev, [k]: v })); setSaved(false); };

  const save = async () => {
    const c = validate(p);
    setErrors(c.errors);
    if (!c.ok) return;
    await saveProfile(c.clean);
    setP(c.clean);
    setSaved(true);
    toast.show({ text: 'Profile saved', tone: 'success' });
  };

  return (
    <TrackerScreen title="Your profile" subtitle="Four facts that make the numbers fit you. Everything here stays on this phone.">
      <Card accent={Colors.cyan}>
        <Text style={Typography.label}>{`${completeness(p)} OF 4 FILLED IN`}</Text>
        <CalcField label="NAME" text value={p.name} onChange={set('name')} placeholder="e.g. Asha" maxLength={60} sub={USED_FOR.name} />
        <CalcField label="AGE" suffix="yrs" value={p.age} onChange={set('age')} sub={errors.age ?? USED_FOR.age} />
        <CalcField label="MONTHLY INCOME (TAKE-HOME)" prefix="₹" value={p.income} onChange={set('income')} sub={errors.income ?? (!p.income && range ? `On the website you chose ${range} a month. Type the exact figure to use it here.` : USED_FOR.income)} />
        <CalcField label="PEOPLE WHO DEPEND ON YOUR INCOME" value={p.dependents} onChange={set('dependents')} sub={errors.dependents ?? USED_FOR.dependents} />
        <TouchableOpacity style={s.btn} accessibilityRole="button" onPress={save}><Text style={s.btnTxt}>{saved ? 'Saved ✓' : 'Save profile'}</Text></TouchableOpacity>
        {Object.keys(errors).length > 0 && <Text style={[Typography.caption, { color: Colors.red, marginTop: Spacing.sm }]} accessibilityRole="alert">Fix the highlighted answers and save again.</Text>}
      </Card>
      <Collapsible title="What is not asked">
        <Bullet>No phone number, e-mail, address, PAN or Aadhaar. Nothing here is needed to work out your numbers.</Bullet>
        <Bullet>Leave any field blank and the screens that use it simply say "not recorded" instead of guessing.</Bullet>
        <Bullet>You can erase all of this from Settings, Privacy and your data.</Bullet>
      </Collapsible>
      <View style={{ height: Spacing.lg }} />
    </TrackerScreen>
  );
}

const s = StyleSheet.create({
  btn: { backgroundColor: Colors.cyan, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: Spacing.sm },
  btnTxt: { color: Colors.bg, fontWeight: '900', fontSize: 14 },
});
