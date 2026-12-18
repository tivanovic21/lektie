import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { MIN_TAP, radius, useTheme } from '@/theme';

/** right / wrong / missed come from the API's ItemResult after checking. */
export type TileState = 'idle' | 'selected' | 'right' | 'wrong' | 'missed' | 'muted';

/** Outlined tappable card with a thick bottom edge: options, statements, events, pairs. */
export function Tile({
  state = 'idle',
  onPress,
  label,
  accent,
  style,
  children,
}: {
  state?: TileState;
  onPress?: () => void;
  /** Screen-reader label when the tile is tappable. */
  label?: string;
  /** Overrides the selected color (match pairs get one color each). */
  accent?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const th = useTheme();
  const [border, bg] = {
    idle: [th.border, th.background],
    selected: [accent ?? th.blue, th.blueTint],
    right: [th.primary, th.primaryTint],
    wrong: [th.danger, th.dangerTint],
    missed: [th.primary, th.background],
    muted: [th.border, th.surface],
  }[state];
  const body = (
    <View style={[styles.tile, { borderColor: border, backgroundColor: bg, borderBottomWidth: th.depth }, style]}>
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: state === 'selected' }}
      style={({ pressed }) => pressed && { transform: [{ translateY: 2 }] }}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    minHeight: MIN_TAP + 4,
    borderWidth: 2,
    borderRadius: radius,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
  },
});
