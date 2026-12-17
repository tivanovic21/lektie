import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { font, MIN_TAP, radius, useTheme } from '@/theme';

type Tone = 'primary' | 'success' | 'neutral';

/** Chunky 3D button: a solid bottom edge that presses in when tapped. */
export function Button({
  label,
  onPress,
  tone = 'primary',
  disabled,
  style,
}: {
  label: string;
  onPress?: () => void;
  tone?: Tone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const th = useTheme();
  const [face, edge] = disabled
    ? [th.locked, th.lockedEdge]
    : {
        primary: [th.primary, th.primaryEdge],
        success: [th.success, th.successEdge],
        neutral: [th.background, th.border],
      }[tone];
  const outlined = tone === 'neutral' && !disabled;
  const textColor = disabled ? th.textMuted : outlined ? th.primary : th.onAccent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: face,
          borderColor: edge,
          borderWidth: outlined ? 2 : 0,
          borderBottomWidth: pressed ? (outlined ? 2 : 0) : 4,
          marginTop: pressed ? (outlined ? 2 : 4) : 0,
        },
        style,
      ]}>
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TAP + 4,
    borderRadius: radius,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: font.black, fontSize: 18, textAlign: 'center' },
});
