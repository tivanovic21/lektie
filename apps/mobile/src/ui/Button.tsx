import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { font, MIN_TAP, radius, useTheme } from '@/theme';

/** primary = green, blue = current step, danger = after a wrong answer, neutral = outlined, white = on a colored bubble (label in `ink`). */
type Tone = 'primary' | 'blue' | 'danger' | 'neutral' | 'white';

/** Chunky 3D button: a solid bottom edge that presses in when tapped. */
export function Button({
  label,
  onPress,
  tone = 'primary',
  ink,
  disabled,
  style,
}: {
  label: string;
  onPress?: () => void;
  tone?: Tone;
  /** Label color for the white tone. */
  ink?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const th = useTheme();
  const [face, edge, textColor] = disabled
    ? [th.locked, th.lockedEdge, th.textMuted]
    : {
        primary: [th.primary, th.primaryEdge, th.onAccent],
        blue: [th.blue, th.blueEdge, th.onAccent],
        danger: [th.danger, th.dangerEdge, th.onAccent],
        neutral: [th.background, th.border, th.blue],
        white: ['#FFFFFF', 'rgba(0,0,0,0.18)', ink ?? th.blue],
      }[tone];
  const outlined = tone === 'neutral' && !disabled;
  const rest = outlined ? 2 : 0;
  const edgeHeight = Math.max(1, th.depth - rest);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: face,
          borderColor: edge,
          borderWidth: outlined ? 2 : 0,
          borderBottomWidth: pressed ? rest : rest + edgeHeight,
          marginTop: pressed ? edgeHeight : 0,
        },
        style,
      ]}>
      <Text style={[styles.label, { color: textColor }]}>{th.caps ? label.toUpperCase() : label}</Text>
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
  label: { fontFamily: font.black, fontSize: 17, letterSpacing: 0.6, textAlign: 'center' },
});
