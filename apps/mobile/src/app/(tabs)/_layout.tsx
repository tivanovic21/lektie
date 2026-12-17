import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, useTheme } from '@/theme';
import { ChatIcon, MapIcon, ProfileIcon, ReviewIcon } from '@/ui/TabIcons';

/** Student tabs with a floating, chunky tab bar. Screens pad their bottom by TAB_BAR_SPACE. */
export default function TabsLayout() {
  const th = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot />
      <TabList
        style={[
          styles.bar,
          {
            bottom: Math.max(bottom, 12),
            backgroundColor: th.background,
            borderColor: th.border,
          },
        ]}>
        <TabTrigger name="index" href="/" asChild>
          <TabButton label="Putovanje" Icon={MapIcon} />
        </TabTrigger>
        <TabTrigger name="review" href="/review" asChild>
          <TabButton label="Ponavljanje" Icon={ReviewIcon} />
        </TabTrigger>
        <TabTrigger name="chat" href="/chat" asChild>
          <TabButton label="Razgovor" Icon={ChatIcon} />
        </TabTrigger>
        <TabTrigger name="profile" href="/profile" asChild>
          <TabButton label="Profil" Icon={ProfileIcon} />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  isFocused,
  label,
  Icon,
  ...props
}: Omit<TabTriggerSlotProps, 'ref'> & { label: string; Icon: ComponentType<{ size?: number }> }) {
  const th = useTheme();
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      style={[
        styles.tab,
        isFocused && { backgroundColor: th.blueTint, borderColor: th.blue },
      ]}>
      <Icon size={30} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
        style={[styles.label, { color: isFocused ? th.blue : th.textMuted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    gap: 4,
    padding: 6,
    borderRadius: 28,
    borderWidth: 2,
    borderBottomWidth: 5,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  label: { fontFamily: font.bold, fontSize: 13 },
});
