import { Glyph } from '@/components/ui/Glyph';
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { TouchableOpacity } from '@/components/ui/Tap';
import { LinearGradient } from '@/components/Gradient';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  icon?: string;
  style?: ViewStyle;
  gradient?: readonly [string, string];
  onPress?: () => void;
}

export function MetricCard({ label, value, sub, accent = Colors.cyan, icon, style, gradient, onPress }: MetricCardProps) {
  // When tappable, the layout styles (width/flex/margins) belong on the touchable and the card fills it.
  const { width, flex, margin, marginHorizontal, marginVertical, ...inner } = (StyleSheet.flatten(style) ?? {}) as ViewStyle;
  const card = (
    <LinearGradient
      colors={gradient ?? ['#0B1531', '#121F43']}
      style={[styles.card, onPress ? inner : style]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {icon && <Glyph icon={icon} size={22} color={accent} style={styles.icon} />}
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accent }]}>{value}</Text>
      {sub && <Text style={styles.sub}>{sub}</Text>}
    </LinearGradient>
  );
  if (!onPress) return card;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={{ width, flex, margin, marginHorizontal, marginVertical }}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      {card}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
    overflow: 'hidden',
    minHeight: 90,
    justifyContent: 'flex-end',
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    opacity: 0.8,
  },
  icon: {
    fontSize: 22,
    marginBottom: Spacing.xs,
  },
  label: {
    ...Typography.label,
    marginBottom: 2,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  sub: {
    ...Typography.caption,
    color: Colors.textDim,
  },
});
