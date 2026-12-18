import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { Children } from '@/parent/Children';
import { logout, useSession } from '@/session';
import { font, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { useCompanionName } from '@/ui/Companion';
import { DateRow } from '@/ui/DateRow';
import { LinkTile } from '@/ui/LinkTile';

/** A parent's children and the goal for the parent's own reading, on the parent's own phone. */
export function ParentHome() {
  const th = useTheme();
  const { them } = useCompanionName();
  const { top } = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: e } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });
  return (
    <ScrollView
      // margin, not padding: text must not scroll under the clock
      style={{ marginTop: top }}
      contentContainerStyle={[styles.content, { paddingBottom: TAB_BAR_SPACE + 16 }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        Bok, {session?.user.displayName}!
      </Text>
      <Children />
      {e && (
        <View style={{ gap: 6 }}>
          <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
            Moje čitanje
          </Text>
          <Text style={[styles.body, { color: th.textMuted }]}>
            {e.book.title}, pročitano {e.readChapters.length}/{e.chapters.length}
          </Text>
          <DateRow label="Želim pročitati do" date={e.examDate} save={(date) => api.setGoalDate(e.id, date)} />
        </View>
      )}
      <View style={{ gap: 12 }}>
        <Button label="Dodaj dijete" onPress={() => router.push('/add-child')} />
        <LinkTile icon="hat-fedora" label={`Uredi ${them}`} href="/outfit" />
        <LinkTile icon="palette" label="Izgled" href="/look" />
        <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  title: { fontFamily: font.black, fontSize: 30 },
  heading: { fontFamily: font.black, fontSize: 21 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
});
