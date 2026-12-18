import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { dana, day, daysUntil } from '@/dates';
import type { Chapter, Enrollment } from '@/types/lektie';
import { font, MIN_TAP, radius, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion, useCompanionName } from '@/ui/Companion';
import { MapScenery } from '@/ui/MapScenery';
import { PathNode, type IconName, type NodeLook } from '@/ui/PathNode';
import type { Point } from '@/ui/road';
import { StartReading } from '@/ui/StartReading';

const SKY = 230;
const NODE = 76;
const FINAL = 92;
const SPACING = 148;
const WIND = [0, 55, 80, 55, 0, -55, -80, -55];
const RIVER_AFTER = 4; // the river crosses between chapters 4 and 5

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

/** The book as a journey on a map, one node per chapter, ending in the final quiz. */
export function JourneyMap() {
  const th = useTheme();
  const companion = useCompanionName();
  const router = useRouter();
  const { width, height: screenHeight } = useWindowDimensions();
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
      setSelected(null);
    },
  });
  const [selected, setSelected] = useState<number | 'final' | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(false);

  if (error)
    return (
      <View style={[styles.center, { backgroundColor: th.background }]}>
        <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
        <Button label="Pokušaj ponovno" onPress={() => refetch()} />
      </View>
    );
  if (e === null) return <StartReading />;
  if (!e)
    return (
      <View style={[styles.center, { backgroundColor: th.background }]}>
        <ActivityIndicator color={th.blue} size="large" />
      </View>
    );

  const k = Math.min(width, 430) / 390;
  const points: Point[] = e.chapters.map((_, i) => ({
    x: width / 2 + WIND[i % WIND.length] * k,
    y: SKY + 70 + i * SPACING,
  }));
  const finalPoint = { x: width / 2, y: SKY + 80 + e.chapters.length * SPACING };
  const height = finalPoint.y + FINAL / 2 + 40 + TAB_BAR_SPACE;

  const states = e.chapters.map((ch) => chapterState(e, ch));
  const allRead = states.every((s) => s === 'toQuiz' || s === 'mastered');
  const nextIndex = states.findIndex((s) => s === 'toQuiz' || s === 'toRead');
  const nextPoint = nextIndex === -1 ? finalPoint : points[nextIndex];
  const toggle = (node: number | 'final') => {
    if (selected === node) return setSelected(null);
    setSelected(node);
    const at = node === 'final' ? finalPoint : points[node - 1];
    // Bring the node and its bubble above the tab bar.
    scroll.current?.scrollTo({ y: Math.max(0, at.y - screenHeight * 0.3), animated: true });
  };

  const exam = daysUntil(e.examDate);
  // Red only when the exam is close: never alarm early.
  const examColor = exam <= 3 ? th.danger : th.blue;

  return (
    <View style={{ flex: 1, backgroundColor: th.map.grass }}>
      <View
        style={[
          styles.topBar,
          { paddingTop: top + 6, backgroundColor: th.background, borderColor: th.border },
        ]}>
        <View accessible accessibilityLabel={`Niz: ${e.streak} dana zaredom`} style={styles.chip}>
          <MaterialCommunityIcons name="fire" size={28} color={e.streak ? th.streak : th.textMuted} />
          <Text style={[styles.chipText, { color: th.text }]}>{e.streak}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ponavljanje: ${e.reviewDue} pitanja`}
          onPress={() => router.push('/review')}
          style={styles.chip}>
          <MaterialCommunityIcons
            name="cards"
            size={26}
            color={e.reviewDue ? th.blue : th.textMuted}
          />
          <Text style={[styles.chipText, { color: e.reviewDue ? th.blue : th.textMuted }]}>
            {e.reviewDue}
          </Text>
        </Pressable>
        <View
          accessible
          accessibilityLabel={`Ispit ${day(e.examDate)}, za ${dana(exam)}`}
          style={styles.chip}>
          <MaterialCommunityIcons name="calendar-star" size={26} color={examColor} />
          <Text style={[styles.chipText, { color: examColor }]}>
            {exam > 0 ? dana(exam) : 'danas'}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={scroll}
        onContentSizeChange={() => {
          if (scrolled.current) return;
          scrolled.current = true;
          scroll.current?.scrollTo({ y: Math.max(0, nextPoint.y - screenHeight * 0.5), animated: false });
        }}>
        <Pressable accessible={false} onPress={() => setSelected(null)} style={{ height }}>
          <MapScenery
            width={width}
            height={height}
            skyHeight={SKY}
            road={[{ x: width / 2, y: SKY - 6 }, ...points, finalPoint]}
            walked={nextIndex === -1 ? points.length + 1 : nextIndex + 1}
            riverAfter={RIVER_AFTER}
            theme={th}
          />

          <View style={[styles.banner, { backgroundColor: th.blueDeep, borderColor: th.blueEdge, borderBottomWidth: th.depth + 1 }]}>
            <Text accessibilityRole="header" style={styles.bannerTitle}>
              {e.book.title}
            </Text>
            <Text style={styles.bannerText}>
              {e.book.author} · pročitano {e.readChapters.length}/{e.chapters.length}
            </Text>
          </View>

          {e.chapters.map((ch, i) => {
            const [icon, look, stateLabel] = LOOK[states[i]];
            return (
              <PathNode
                key={ch.id}
                {...points[i]}
                size={NODE}
                icon={icon}
                look={look}
                halo={i === nextIndex}
                label={`${ch.number}. poglavlje, ${ch.title}, ${stateLabel}`}
                selected={selected === ch.number}
                onPress={() => toggle(ch.number)}
              />
            );
          })}
          <PathNode
            {...finalPoint}
            size={FINAL}
            icon="trophy"
            look={allRead ? 'current' : 'locked'}
            halo={nextIndex === -1}
            label={`Završni kviz, ${allRead ? 'otvoren' : 'zaključan'}`}
            selected={selected === 'final'}
            onPress={() => toggle('final')}
          />

          {/* The companion walks beside the next step; tapping them opens the chat. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Razgovaraj sa ${companion.withThem}`}
            onPress={() => router.navigate('/chat')}
            style={{
              position: 'absolute',
              left: nextPoint.x + (nextPoint.x > width / 2 ? -78 : 78) - 28,
              top: nextPoint.y + 4 - 66,
            }}>
            <Companion />
          </Pressable>

          {selected === null && (
            <Tooltip x={nextPoint.x} y={nextPoint.y - (nextIndex === -1 ? FINAL : NODE) / 2} />
          )}

          {typeof selected === 'number' && (
            <ChapterBubble
              chapter={e.chapters[selected - 1]}
              state={states[selected - 1]}
              at={points[selected - 1]}
              width={width}
              busy={markRead.isPending}
              onRead={() => markRead.mutate(e.chapters[selected - 1])}
              onQuiz={() => {
                setSelected(null);
                router.push({
                  pathname: '/quiz',
                  params: { kind: 'chapter', chapterId: e.chapters[selected - 1].id },
                });
              }}
            />
          )}
          {selected === 'final' && (
            <Bubble at={finalPoint} size={FINAL} width={width} tone={allRead ? 'blue' : 'grey'}>
              <BubbleText tone={allRead ? 'blue' : 'grey'} title="Završni kviz">
                {allRead
                  ? 'Pitanja iz cijele knjige. Pokaži što znaš!'
                  : 'Otvara se kad pročitaš sva poglavlja.'}
              </BubbleText>
              {allRead && (
                <Button
                  tone="white"
                  ink={th.blueDeep}
                  label="Kreni"
                  onPress={() => {
                    setSelected(null);
                    router.push({ pathname: '/quiz', params: { kind: 'final' } });
                  }}
                />
              )}
            </Bubble>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

type BubbleTone = 'blue' | 'gold' | 'grey';

function ChapterBubble({
  chapter: ch,
  state,
  at,
  width,
  busy,
  onRead,
  onQuiz,
}: {
  chapter: Chapter;
  state: ChapterState;
  at: Point;
  width: number;
  busy: boolean;
  onRead: () => void;
  onQuiz: () => void;
}) {
  const th = useTheme();
  const tone: BubbleTone = state === 'mastered' ? 'gold' : state === 'locked' ? 'grey' : 'blue';
  const meta = [
    ch.readingMinutes && `oko ${ch.readingMinutes} min`,
    ch.plannedFor && `plan: ${day(ch.plannedFor)}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const text = {
    locked: `Prvo pročitaj ${ch.number - 1}. poglavlje.`,
    toRead: `Pročitaj ovo poglavlje u knjizi pa se vrati. ${meta}`,
    toQuiz: 'Pročitano! Sad riješi kratki kviz.',
    mastered: 'Kviz riješen. Bravo!',
  }[state];
  return (
    <Bubble at={at} size={NODE} width={width} tone={tone}>
      <BubbleText tone={tone} title={`${ch.number}. ${ch.title}`}>
        {text}
      </BubbleText>
      {state === 'toRead' && (
        <Button tone="white" ink={th.blueDeep} label="Pročitano!" disabled={busy} onPress={onRead} />
      )}
      {state === 'toQuiz' && (
        <Button tone="white" ink={th.blueDeep} label="Riješi kviz" onPress={onQuiz} />
      )}
      {state === 'mastered' && (
        <Button tone="white" ink={th.onGold} label="Ponovi kviz" onPress={onQuiz} />
      )}
    </Bubble>
  );
}

/** Popover under a node, with a little arrow pointing up at it. */
function Bubble({
  at,
  size,
  width,
  tone,
  children,
}: {
  at: Point;
  size: number;
  width: number;
  tone: BubbleTone;
  children: React.ReactNode;
}) {
  const th = useTheme();
  const [bg, edge] = {
    blue: [th.blueDeep, th.blueEdge],
    gold: [th.gold, th.goldEdge],
    grey: [th.surface, th.border],
  }[tone];
  const left = 16;
  const arrowLeft = Math.min(Math.max(at.x - left - 12, 24), width - left * 2 - 48);
  return (
    <View
      style={[
        styles.bubble,
        { top: at.y + size / 2 + 18, left, right: left, backgroundColor: bg, borderColor: edge, borderBottomWidth: th.depth + 1 },
      ]}>
      <View style={[styles.arrow, { left: arrowLeft, backgroundColor: bg, borderColor: edge }]} />
      {children}
    </View>
  );
}

function BubbleText({
  tone,
  title,
  children,
}: {
  tone: BubbleTone;
  title: string;
  children: React.ReactNode;
}) {
  const th = useTheme();
  const ink = { blue: th.onAccent, gold: th.onGold, grey: th.text }[tone];
  return (
    <View style={{ gap: 4 }}>
      <Text style={[styles.bubbleTitle, { color: ink }]}>{title}</Text>
      <Text style={[styles.body, { color: ink }]}>{children}</Text>
    </View>
  );
}

/** "KRENI!" label above the next step. It bounces, except in the calmer sunset look. */
function Tooltip({ x, y }: { x: number; y: number }) {
  const th = useTheme();
  const still = th.look === 'sunset';
  const [bounce] = useState(() => new Animated.Value(0));
  const start = useCallback(
    (view: unknown) => {
      if (!view || still) return;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(bounce, { toValue: -6, duration: 500, useNativeDriver: true }),
          Animated.timing(bounce, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]),
      );
      AccessibilityInfo.isReduceMotionEnabled().then((reduced) => reduced || loop.start());
      return () => loop.stop();
    },
    [bounce, still],
  );
  return (
    <Animated.View
      ref={start}
      pointerEvents="none"
      style={[
        styles.tooltip,
        {
          left: x - 55,
          top: y - 54,
          backgroundColor: th.background,
          borderColor: th.border,
          transform: [{ translateY: bounce }],
        },
      ]}>
      <Text style={[styles.tooltipText, { color: th.blue }]}>{th.caps ? 'KRENI!' : 'Kreni!'}</Text>
      <View style={[styles.tooltipArrow, { backgroundColor: th.background, borderColor: th.border }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 8,
    borderBottomWidth: 2,
    zIndex: 1,
  },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: MIN_TAP, paddingHorizontal: 8 },
  chipText: { fontFamily: font.black, fontSize: 19 },
  banner: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    borderRadius: radius,
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 4,
  },
  bannerTitle: { fontFamily: font.black, fontSize: 21, lineHeight: 26, color: '#FFFFFF' },
  bannerText: { fontFamily: font.bold, fontSize: 15, color: '#FFFFFF' },
  bubble: {
    position: 'absolute',
    borderRadius: radius,
    borderWidth: 2,
    padding: 16,
    gap: 14,
  },
  arrow: {
    position: 'absolute',
    top: -12,
    width: 22,
    height: 22,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    transform: [{ rotate: '45deg' }],
    borderTopLeftRadius: 4,
  },
  bubbleTitle: { fontFamily: font.black, fontSize: 20, lineHeight: 25 },
  tooltip: {
    position: 'absolute',
    width: 110,
    alignItems: 'center',
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 2,
  },
  tooltipText: { fontFamily: font.black, fontSize: 17, letterSpacing: 0.8 },
  tooltipArrow: {
    position: 'absolute',
    bottom: -8,
    width: 14,
    height: 14,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
});
