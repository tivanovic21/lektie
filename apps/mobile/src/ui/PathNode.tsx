import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

export type NodeLook = 'locked' | 'current' | 'star';
export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** One round 3D node on the map, centred on (x, y). */
export function PathNode({
  x,
  y,
  size,
  icon,
  label,
  look,
  halo,
  selected,
  onPress,
}: {
  x: number;
  y: number;
  size: number;
  icon: IconName;
  /** Screen-reader label: chapter, title and state. */
  label: string;
  look: NodeLook;
  /** Ring that marks the next step. */
  halo?: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const th = useTheme();
  const [face, edge, ink] = {
    locked: [th.locked, th.lockedEdge, th.textMuted],
    current: [th.blue, th.blueEdge, th.onAccent],
    star: [th.gold, th.goldEdge, th.onGold],
  }[look];

  return (
    <View style={[styles.wrap, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}>
      {halo && (
        <View
          pointerEvents="none"
          style={[
            styles.halo,
            { width: size + 22, height: size + 22, borderColor: 'rgba(255,255,255,0.85)' },
          ]}
        />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: selected }}
        onPress={onPress}
        style={({ pressed }) => [
          styles.node,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: face,
            borderBottomColor: edge,
            borderBottomWidth: pressed ? 2 : th.depth * 2,
            marginTop: pressed ? th.depth * 2 - 2 : 0,
          },
        ]}>
        <MaterialCommunityIcons name={icon} size={size * 0.46} color={ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', alignItems: 'center' },
  node: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', left: -11, top: -11, borderRadius: 999, borderWidth: 7 },
});
