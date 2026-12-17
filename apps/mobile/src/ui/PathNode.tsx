import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, useTheme } from '@/theme';

export type NodeLook = 'locked' | 'current' | 'done' | 'star';
export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** One round 3D node on the book path, with an info bubble (children) when selected. */
export function PathNode({
  icon,
  title,
  label,
  look,
  offset,
  big,
  halo,
  selected,
  onSelect,
  children,
}: {
  icon: IconName;
  title: string;
  /** Screen-reader label: chapter, title and state. */
  label: string;
  look: NodeLook;
  /** Horizontal shift that makes the path wind left and right. */
  offset: number;
  big?: boolean;
  /** Ring that marks the next step. */
  halo?: boolean;
  selected: boolean;
  onSelect: () => void;
  children?: ReactNode;
}) {
  const th = useTheme();
  const size = big ? 88 : 72;
  const [face, edge] = {
    locked: [th.locked, th.lockedEdge],
    current: [th.primary, th.primaryEdge],
    done: [th.success, th.successEdge],
    star: [th.gold, th.goldEdge],
  }[look];

  return (
    <View style={styles.wrap}>
      <View style={{ transform: [{ translateX: offset }], alignItems: 'center' }}>
        <View>
          {halo && (
            <View
              pointerEvents="none"
              style={[
                styles.halo,
                { width: size + 20, height: size + 20, borderColor: th.primaryTint },
              ]}
            />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={onSelect}
            style={({ pressed }) => [
              styles.node,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: face,
                borderBottomColor: edge,
                borderBottomWidth: pressed ? 2 : 7,
                marginTop: pressed ? 5 : 0,
              },
            ]}>
            <MaterialCommunityIcons
              name={icon}
              size={big ? 40 : 34}
              color={look === 'locked' ? th.textMuted : th.onAccent}
            />
          </Pressable>
        </View>
        <Text
          numberOfLines={2}
          style={[styles.title, { color: look === 'locked' ? th.textMuted : th.text }]}>
          {title}
        </Text>
      </View>
      {selected && children && (
        <View style={[styles.bubble, { backgroundColor: th.surface, borderColor: th.border }]}>
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 10, alignSelf: 'stretch' },
  node: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', left: -10, top: -10, borderRadius: 999, borderWidth: 6 },
  title: { marginTop: 8, fontFamily: font.bold, fontSize: 15, maxWidth: 200, textAlign: 'center' },
  bubble: {
    alignSelf: 'stretch',
    borderRadius: radius,
    borderWidth: 2,
    padding: 16,
    gap: 12,
    marginTop: 12,
  },
});
