import React from 'react';
import { StyleSheet, Text, type TextStyle, type StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { translate, useLang } from '@/lib/i18n';

type Name = React.ComponentProps<typeof Ionicons>['name'];

/** Screens name their icons with an emoji; this draws each as one line icon from a single family, so every list looks the same on every phone.
 *  An emoji that is not listed is drawn as itself. */
const MAP: Record<string, Name> = {
  '🛡': 'shield-checkmark-outline', '📈': 'trending-up-outline', '🎯': 'locate-outline', '🏠': 'home-outline', '🧾': 'receipt-outline', '💰': 'cash-outline',
  '🏦': 'business-outline', '🏛': 'library-outline', '🧭': 'compass-outline', '🛟': 'help-buoy-outline', '📊': 'bar-chart-outline', '🏥': 'medkit-outline',
  '🧮': 'calculator-outline', '🔥': 'flame-outline', '📅': 'calendar-outline', '🗓': 'calendar-outline', '🚗': 'car-outline', '🗺': 'map-outline', '💳': 'card-outline',
  '👤': 'person-outline', '🏢': 'business-outline', '🌅': 'sunny-outline', '⛓': 'link-outline', '🧬': 'finger-print-outline', '🥇': 'medal-outline',
  '🚨': 'alert-circle-outline', '📰': 'newspaper-outline', '📄': 'document-text-outline', '💼': 'briefcase-outline', '💡': 'bulb-outline', '🎬': 'film-outline',
  '🎓': 'school-outline', '🎁': 'gift-outline', '❤': 'heart-outline', '⚠': 'warning-outline', '🪙': 'ellipse-outline', '🧠': 'bulb-outline', '🔎': 'search-outline',
  '🔍': 'search-outline', '🔁': 'repeat-outline', '🔄': 'refresh-outline', '📮': 'mail-outline', '✉': 'mail-outline', '📦': 'cube-outline', '📜': 'document-text-outline',
  '📚': 'book-outline', '📒': 'book-outline', '💾': 'save-outline', '💸': 'paper-plane-outline', '🏧': 'cash-outline', '🏖': 'umbrella-outline', '🎲': 'dice-outline',
  '🎂': 'gift-outline', '✈': 'airplane-outline', '✅': 'checkmark-circle-outline', '✓': 'checkmark-outline', '₿': 'logo-bitcoin', '🧩': 'extension-puzzle-outline',
  '🤖': 'hardware-chip-outline', '🛍': 'bag-outline', '🚀': 'rocket-outline', '🔮': 'telescope-outline', '🔭': 'telescope-outline', '🔬': 'flask-outline',
  '🔔': 'notifications-outline', '🔓': 'lock-open-outline', '📶': 'cellular-outline', '📱': 'phone-portrait-outline', '📥': 'download-outline', '📏': 'resize-outline',
  '📍': 'location-outline', '📌': 'pin-outline', '📋': 'clipboard-outline', '📉': 'trending-down-outline', '💻': 'laptop-outline', '💱': 'swap-horizontal-outline',
  '💬': 'chatbubble-outline', '💧': 'water-outline', '💎': 'diamond-outline', '👶': 'happy-outline', '👫': 'people-outline', '👧': 'happy-outline', '👑': 'ribbon-outline',
  '🏋': 'barbell-outline', '🏆': 'trophy-outline', '🎮': 'game-controller-outline', '🎧': 'headset-outline', '🌱': 'leaf-outline', '🌟': 'star-outline', '✨': 'sparkles-outline',
  '⚡': 'flash-outline', '🇮🇳': 'flag-outline', '⚖': 'scale-outline', '☁': 'cloud-outline', '👁': 'eye-outline', '✍': 'create-outline', '🔧': 'construct-outline', '⭐': 'star', '☑': 'checkbox', '☐': 'square-outline', '⬜': 'square-outline',
  '🟢': 'ellipse', '🔴': 'ellipse', '🔒': 'lock-closed-outline', '👆': 'finger-print-outline', '⌫': 'backspace-outline', '👍': 'thumbs-up-outline', '👎': 'thumbs-down-outline', '🔖': 'bookmark-outline', '🍽': 'restaurant-outline', '🛒': 'cart-outline', '🚕': 'car-outline', '📺': 'tv-outline', '🩺': 'medkit-outline', '⛰': 'trail-sign-outline', '🌴': 'sunny-outline', '🍂': 'leaf-outline', '🔗': 'link-outline', '🌪': 'thunderstorm-outline', '🍼': 'happy-outline', '👴': 'person-outline', '💀': 'skull-outline', '💍': 'diamond-outline', '💞': 'heart-outline', '⚪': 'ellipse', '🟡': 'ellipse',
};

export function Glyph({ icon, size = 20, color, style }: { icon?: string; size?: number; color: string; style?: StyleProp<TextStyle> }) {
  const name = icon ? MAP[icon.replace(/️/g, '')] : undefined;
  if (name) return <Ionicons name={name} size={size} color={color} style={style} accessibilityElementsHidden importantForAccessibility="no" />;
  return <Text style={[{ fontSize: size, color }, style]}>{icon ?? '•'}</Text>;
}

const LEAD = /^((?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}|[☐☑])️?)\s*/u;
export const plainText = (s: string) => s.replace(LEAD, '');

/** A line that starts with an emoji, drawn with the matching line icon. The whole string is translated first, so Hindi keys keep their emoji. */
export function IconText({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  useLang();
  const out = translate(text);
  const m = LEAD.exec(out);
  if (!m) return <Text style={style}>{out}</Text>;
  const st: any = StyleSheet.flatten(style) ?? {};
  return <Text style={style}><Glyph icon={m[1]} size={(st.fontSize ?? 14) + 2} color={st.color ?? Colors.textPrimary} />{' '}{out.slice(m[0].length)}</Text>;
}
