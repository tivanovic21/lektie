import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { useSession } from '@/session';
import { font, useTheme } from '@/theme';
import { ChatIcon, ChildrenIcon, MapIcon, ProfileIcon, ReviewIcon } from '@/ui/TabIcons';

/**
 * The main tabs with a floating, chunky tab bar. Screens pad their bottom by TAB_BAR_SPACE.
 * Parents have their children first, students their profile last.
 */
export default function TabsLayout() {
  const th = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { data: session } = useSession();
  const isParent = session?.user.role === 'PARENT';
  const { data: enrollment } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });
  // A student without a book has only one thing to do: pick it.
  const hidden = enrollment === null && !isParent;
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot />
      <TabList
        style={[
          styles.bar,
          hidden && { display: 'none' },
          {
            bottom: Math.max(bottom, 12),
            backgroundColor: th.background,
            borderColor: th.border,
            borderBottomWidth: th.depth + 1,
          },
        ]}>
        <TabTrigger name="index" href="/" asChild>
          {isParent ? (
            <TabButton label="Djeca" Icon={ChildrenIcon} />
          ) : (
            <TabButton label="Putovanje" Icon={MapIcon} />
          )}
        </TabTrigger>
        {isParent && (
          <TabTrigger name="reading" href="/reading" asChild>
            <TabButton label="Putovanje" Icon={MapIcon} />
          </TabTrigger>
        )}
        <TabTrigger name="review" href="/review" asChild>
          <TabButton label="Ponavljanje" Icon={ReviewIcon} />
        </TabTrigger>
        <TabTrigger name="chat" href="/chat" asChild>
          <TabButton label="Razgovor" Icon={ChatIcon} />
        </TabTrigger>
        {!isParent && (
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton label="Profil" Icon={ProfileIcon} />
          </TabTrigger>
        )}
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
        style={[styles.label, { color: isFocused ? th.text : th.textMuted }]}>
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
