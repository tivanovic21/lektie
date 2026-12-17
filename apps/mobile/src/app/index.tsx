import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import type { Chapter, Enrollment } from '@/types/lektie';
import { font, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { PathNode, type IconName, type NodeLook } from '@/ui/PathNode';

const WIND = [0, 50, 70, 50, 0, -50, -70, -50];

/** "2027-01-08" -> "8. 1." */
const day = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${+d}. ${+m}.`;
};

type ChapterState = 'locked' | 'toRead' | 'toQuiz' | 'mastered';

function chapterState(e: Enrollment, ch: Chapter): ChapterState {
  if (e.masteredChapters.includes(ch.number)) return 'mastered';
  if (e.readChapters.includes(ch.number)) return 'toQuiz';
  const lastRead = Math.max(0, ...e.readChapters);
  return ch.number === lastRead + 1 ? 'toRead' : 'locked';
}

const LOOK: Record<ChapterState, [IconName, NodeLook, string]> = {
  locked: ['lock', 'locked', 'zaključano'],
  toRead: ['book-open-variant', 'current', 'za čitanje'],
  toQuiz: ['pencil', 'current', 'čeka kviz'],
  mastered: ['star', 'star', 'riješeno'],
};

/** Home: the book and its path of chapters, ending in the final quiz. */
export default function Home() {
  const th = useTheme();
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: e, error, refetch } = useQuery({
    queryKey: ['enrollment'],
    queryFn: api.getEnrollment,
  });
  const markRead = useMutation({
    mutationFn: (ch: Chapter) => api.markChapterRead(e!.id, ch.id),
    onSuccess: (updated) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      queryClient.setQueryData(['enrollment'], updated);
    },
  });
  const [picked, setPicked] = useState<{ when: string; node: number | 'final' | null }>();

  if (error)
    return (
      <View style={[styles.center, { paddingTop: top }]}>
        <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
        <Button label="Pokušaj ponovno" onPress={() => refetch()} />
      </View>
    );
  if (!e)
    return (
      <View style={styles.center}>
        <ActivityIndicator color={th.primary} size="large" />
      </View>
    );

  const states = e.chapters.map((ch) => chapterState(e, ch));
  const allRead = states.every((s) => s === 'toQuiz' || s === 'mastered');
  // The open bubble defaults to the next step; a tap only counts until the next step changes.
  const nextIndex = states.findIndex((s) => s === 'toQuiz' || s === 'toRead');
  const next = nextIndex === -1 ? ('final' as const) : e.chapters[nextIndex].number;
  const when = String(next) + e.readChapters.length;
  const selected = picked?.when === when ? picked.node : next;
  const select = (node: number | 'final') =>
    setPicked({ when, node: selected === node ? null : node });

  return (
    <ScrollView
      style={{ backgroundColor: th.background }}
      contentContainerStyle={[styles.content, { paddingTop: top + 16 }]}>
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
          {e.book.title}
        </Text>
        <Text style={[styles.body, { color: th.textMuted }]}>{e.book.author}</Text>
      </View>

      <View style={[styles.card, { borderColor: th.border }]}>
        <View style={styles.row}>
          <MaterialCommunityIcons name="calendar-check" size={22} color={th.primary} />
          <Text style={[styles.body, { color: th.text }]}>Ispit {day(e.examDate)}</Text>
        </View>
        <View style={styles.row}>
          <MaterialCommunityIcons name="book-open-page-variant" size={22} color={th.primary} />
          <Text style={[styles.body, { color: th.text }]}>
            Pročitano {e.readChapters.length} od {e.chapters.length} poglavlja
          </Text>
        </View>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: e.chapters.length, now: e.readChapters.length }}
          style={[styles.track, { backgroundColor: th.border }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: th.success,
                width: `${(e.readChapters.length / e.chapters.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      {e.chapters.map((ch, i) => {
        const state = states[i];
        const [icon, look, stateLabel] = LOOK[state];
        return (
          <PathNode
            key={ch.id}
            icon={icon}
            look={look}
            title={`${ch.number}. ${ch.title}`}
            label={`${ch.number}. poglavlje, ${ch.title}, ${stateLabel}`}
            offset={WIND[i % WIND.length]}
            halo={i === nextIndex}
            selected={selected === ch.number}
            onSelect={() => select(ch.number)}>
            <Text style={[styles.bubbleTitle, { color: th.text }]}>{ch.title}</Text>
            {(ch.plannedFor || ch.readingMinutes) && (
              <Text style={[styles.body, { color: th.textMuted }]}>
                {[
                  ch.plannedFor && `Plan: ${day(ch.plannedFor)}`,
                  ch.readingMinutes && `oko ${ch.readingMinutes} min čitanja`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            )}
            {state === 'locked' && (
              <Text style={[styles.body, { color: th.text }]}>
                Prvo pročitaj {ch.number - 1}. poglavlje.
              </Text>
            )}
            {state === 'toRead' && (
              <Button
                label="Pročitao/la sam!"
                disabled={markRead.isPending}
                onPress={() => markRead.mutate(ch)}
              />
            )}
            {state === 'toQuiz' && <Button label="Riješi kviz" disabled />}
            {state === 'mastered' && <Button tone="neutral" label="Ponovi kviz" disabled />}
          </PathNode>
        );
      })}

      <PathNode
        icon={allRead ? 'trophy' : 'lock'}
        look={allRead ? 'current' : 'locked'}
        big
        halo={next === 'final'}
        title="Završni kviz"
        label={`Završni kviz, ${allRead ? 'otvoren' : 'zaključan'}`}
        offset={0}
        selected={selected === 'final'}
        onSelect={() => select('final')}>
        {allRead ? (
          <Button label="Kreni na završni kviz" disabled />
        ) : (
          <Text style={[styles.body, { color: th.text }]}>
            Otvara se kad pročitaš sva poglavlja.
          </Text>
        )}
      </PathNode>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  content: { padding: 20, gap: 16, paddingBottom: 48 },
  title: { fontFamily: font.black, fontSize: 28, lineHeight: 34 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  bubbleTitle: { fontFamily: font.black, fontSize: 20 },
  card: { borderWidth: 2, borderBottomWidth: 4, borderRadius: radius, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { height: 16, borderRadius: 8, overflow: 'hidden' },
  fill: { height: 16, borderRadius: 8 },
});
