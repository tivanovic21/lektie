import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { dana } from '@/dates';
import { logout, useSession } from '@/session';
import { font, radius, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion, useCompanionName } from '@/ui/Companion';
import { LinkTile } from '@/ui/LinkTile';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** The student's own progress, connecting a parent, the companion's outfit, the app's look, and logging out. */
export default function ProfileScreen() {
  const th = useTheme();
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: session } = useSession();
  const { them } = useCompanionName();
  const { data: e } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });

  const stats: [IconName, string, string, string][] = e
    ? [
        ['fire', th.streak, dana(e.streak), 'zaredom čitaš'],
        ['book-open-variant', th.blue, `${e.readChapters.length}/${e.chapters.length}`, 'pročitanih poglavlja'],
        ['star', th.goldEdge, `${e.masteredChapters.length}/${e.chapters.length}`, 'riješenih kvizova'],
        ['cards', th.blue, String(e.reviewDue), 'pitanja za ponavljanje'],
      ]
    : [];

  return (
    <ScrollView
      style={{ backgroundColor: th.background }}
      contentContainerStyle={[styles.content, { paddingTop: top + 24, paddingBottom: TAB_BAR_SPACE + 16 }]}>
      <View style={styles.hero}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Uredi ${them}`}
          onPress={() => router.push('/outfit')}>
          <View style={[styles.avatar, { backgroundColor: th.blueTint, borderColor: th.blue }]}>
            <Companion size={80} />
          </View>
          <View style={[styles.badge, { backgroundColor: th.blue, borderColor: th.background }]}>
            <MaterialCommunityIcons name="pencil" size={20} color={th.onAccent} />
          </View>
        </Pressable>
        <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
          {session?.user.displayName}
        </Text>
        {e && <Text style={[styles.body, { color: th.textMuted }]}>Čitaš: {e.book.title}</Text>}
      </View>

      <View style={styles.stats}>
        {stats.map(([icon, color, value, label]) => (
          <View
            key={label}
            accessible
            accessibilityLabel={`${value} ${label}`}
            style={[styles.stat, { borderColor: th.border, borderBottomWidth: th.depth }]}>
            <MaterialCommunityIcons name={icon} size={30} color={color} />
            <Text style={[styles.statValue, { color: th.text }]}>{value}</Text>
            <Text style={[styles.small, { color: th.textMuted }]}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <LinkTile icon="account-supervisor" label="Moji roditelji" href="/parents" />
        <LinkTile icon="hat-fedora" label={`Uredi ${them}`} href="/outfit" />
        <LinkTile icon="palette" label="Izgled" href="/look" />
        <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  hero: { alignItems: 'center', gap: 6 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: font.black, fontSize: 30, marginTop: 6 },
  body: { fontFamily: font.regular, fontSize: 17, textAlign: 'center' },
  small: { fontFamily: font.bold, fontSize: 14 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: {
    flexBasis: '46%',
    flexGrow: 1,
    borderWidth: 2,
    borderRadius: radius,
    padding: 14,
    gap: 4,
  },
  statValue: { fontFamily: font.black, fontSize: 24 },
});
