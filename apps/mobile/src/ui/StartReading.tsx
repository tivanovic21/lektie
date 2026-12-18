import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { dana, daysUntil, inDays, isoDay } from '@/dates';
import { logout, useSession } from '@/session';
import type { Id } from '@/types/lektie';
import { font, radius, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion } from '@/ui/Companion';
import { Tile } from '@/ui/Tile';

/**
 * First step: pick the book and the day to finish by. The API makes the reading plan.
 * Students see it instead of the tabs; parents may never start a book, so they keep their tabs.
 */
export function StartReading() {
  const th = useTheme();
  const dark = useColorScheme() === 'dark';
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const isParent = session?.user.role === 'PARENT';
  const { data: books, error, refetch } = useQuery({ queryKey: ['books'], queryFn: api.getBooks });
  const [picked, setPicked] = useState<Id>();
  const [exam, setExam] = useState(() => inDays(14));

  const bookId = picked ?? books?.[0]?.id;
  const start = useMutation({
    mutationFn: () => api.createEnrollment({ bookId: bookId!, examDate: isoDay(exam) }),
    // The home tab then shows the map.
    onSuccess: (enrollment) => queryClient.setQueryData(['enrollment'], enrollment),
  });

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: top + 16 }]}>
        <View style={styles.hero}>
          <Companion size={72} />
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
              Bok, {session?.user.displayName}!
            </Text>
            <Text style={[styles.body, { color: th.textMuted }]}>Krećemo na put kroz knjigu.</Text>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
            Koju knjigu čitaš?
          </Text>
          {error ? (
            <>
              <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
              <Button label="Pokušaj ponovno" onPress={() => refetch()} />
            </>
          ) : !books ? (
            <ActivityIndicator color={th.blue} size="large" />
          ) : (
            books.map((b) => (
              <Tile
                key={b.id}
                state={b.id === bookId ? 'selected' : 'idle'}
                label={`${b.title}, ${b.author}`}
                onPress={() => setPicked(b.id)}>
                <View style={styles.book}>
                  <MaterialCommunityIcons name="book-open-variant" size={32} color={th.blue} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.bookTitle, { color: th.text }]}>{b.title}</Text>
                    <Text style={[styles.small, { color: th.textMuted }]}>{b.author}</Text>
                  </View>
                </View>
              </Tile>
            ))
          )}
        </View>

        <View style={{ gap: 10 }}>
          <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
            {isParent ? 'Do kad želiš pročitati knjigu?' : 'Kad je ispit?'}
          </Text>
          <View style={[styles.calendar, { borderColor: th.border }]}>
            <DateTimePicker
              value={exam}
              mode="date"
              display="inline"
              minimumDate={inDays(1)}
              locale="hr-HR"
              accentColor={th.blue}
              themeVariant={dark ? 'dark' : 'light'}
              onValueChange={(_, date) => setExam(date)}
            />
          </View>
        </View>
        {!isParent && (
          <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
        )}
      </ScrollView>

      <View style={[styles.footer, { borderColor: th.border, paddingBottom: isParent ? TAB_BAR_SPACE : bottom + 8 }]}>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.small, styles.centered, { color: start.error ? th.danger : th.textMuted }]}>
          {start.error
            ? 'Nije uspjelo. Pokušaj ponovno.'
            : `${isParent ? 'Do cilja' : 'Do ispita'}: ${dana(daysUntil(isoDay(exam)))}. Složit ćemo ti plan čitanja.`}
        </Text>
        <Button label="Krenimo!" disabled={!bookId || start.isPending} onPress={() => start.mutate()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: font.black, fontSize: 30 },
  heading: { fontFamily: font.black, fontSize: 22 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: font.bold, fontSize: 14, lineHeight: 19 },
  centered: { textAlign: 'center' },
  book: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6 },
  bookTitle: { fontFamily: font.black, fontSize: 18 },
  calendar: { borderWidth: 2, borderBottomWidth: 4, borderRadius: radius, padding: 8 },
  footer: { borderTopWidth: 2, paddingHorizontal: 20, paddingTop: 12, gap: 10 },
});
