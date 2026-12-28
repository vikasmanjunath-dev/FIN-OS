import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { TouchableOpacity } from '@/components/ui/Tap';
import { Btn, Colors, Spacing, Typography } from '@/constants/theme';

export default function NotFound() {
  return (
    <View style={s.wrap}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={Typography.h2} accessibilityRole="header">This screen is not in the app</Text>
      <Text style={[Typography.caption, s.note]}>The link may be old or mistyped.</Text>
      <TouchableOpacity style={s.btn} accessibilityRole="button" onPress={() => router.replace('/')}>
        <Text style={s.btnTxt}>Go to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  note: { marginTop: Spacing.sm, marginBottom: Spacing.lg, textAlign: 'center' },
  btn: { ...Btn.base, backgroundColor: Colors.cyan },
  btnTxt: { ...Btn.text, color: Colors.bg },
});
