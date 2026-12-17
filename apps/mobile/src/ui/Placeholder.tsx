import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, useTheme } from '@/theme';

/** Stand-in for a tab whose screen is built in a later iteration. */
export function Placeholder({
  Icon,
  title,
  text,
}: {
  Icon: ComponentType<{ size?: number }>;
  title: string;
  text: string;
}) {
  const th = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: th.background }]}>
      <Icon size={96} />
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        {title}
      </Text>
      <Text style={[styles.text, { color: th.textMuted }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  title: { fontFamily: font.black, fontSize: 26 },
  text: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, textAlign: 'center' },
});
