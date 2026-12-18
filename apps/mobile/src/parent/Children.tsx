import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import * as api from '@/api';
import { dana, day, daysUntil, inDays, isoDay, poglavlja } from '@/dates';
import type { ChildProgress, ChildStats, Enrollment, Id } from '@/types/lektie';
import { font, MIN_TAP, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

/**
 * What a parent sees: progress, stats and the AI switch, one child at a time.
 * On the child's phone it gets the unlocked parent's token and shows only that child, without disconnecting.
 */
export function Children({ parentToken, onlyChild }: { parentToken?: string; onlyChild?: Id }) {
  const th = useTheme();
  const [picked, setPicked] = useState<Id>();
  const { data, error, refetch } = useQuery({
    queryKey: ['children'],
    queryFn: () => api.getChildren(parentToken),
    gcTime: 0, // nothing of the parent's stays on the child's phone after locking
  });

  if (error)
    return (
      <View style={{ gap: 12 }}>
        <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
        <Button label="Pokušaj ponovno" onPress={() => refetch()} />
      </View>
    );
  if (!data) return <ActivityIndicator color={th.blue} size="large" />;

  const children = onlyChild ? data.filter((c) => c.student.id === onlyChild) : data;
  const child = children.find((c) => c.student.id === picked) ?? children[0];
  if (!child)
    return (
      <Text style={[styles.body, { color: th.text }]}>
        {onlyChild
          ? 'Ovo dijete nije povezano s vašim računom. Povežite ga kodom iz svoje aplikacije.'
          : 'Još nemate povezano dijete. Dodajte ga kodom koji dijete upiše na svom mobitelu.'}
      </Text>
    );

  return (
    <View style={{ gap: 28 }}>
      {children.length > 1 && (
        <View accessibilityRole="tablist" style={[styles.picker, { backgroundColor: th.surface }]}>
          {children.map(({ student }) => {
            const selected = student === child.student;
            return (
              <Pressable
                key={student.id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setPicked(student.id)}
                style={[
                  styles.pick,
                  { borderColor: selected ? th.blue : 'transparent' },
                  selected && { backgroundColor: th.blueTint },
                ]}>
                <Text style={[styles.pickText, { color: selected ? th.text : th.textMuted }]}>
                  {student.displayName}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <Child
        key={child.student.id}
        child={child}
        showName={children.length === 1}
        parentToken={parentToken}
      />
    </View>
  );
}

function Child({
  child,
  showName,
  parentToken,
}: {
  child: ChildProgress;
  showName: boolean; // the picker already shows it
  parentToken?: string;
}) {
  const th = useTheme();
  const { student, enrollment: e, stats } = child;
  return (
    <>
      <View style={{ gap: 14 }}>
        <View style={{ gap: 2 }}>
          {showName && (
            <Text accessibilityRole="header" style={[styles.name, { color: th.text }]}>
              {student.displayName}
            </Text>
          )}
          <Text style={[styles.body, { color: th.textMuted }]}>
            {e ? e.book.title : 'Još nije odabrana knjiga.'}
          </Text>
        </View>
        {e && <Overview enrollment={e} />}
        {e && <ExamDate studentId={student.id} examDate={e.examDate} parentToken={parentToken} />}
      </View>
      {e && (
        <>
          <Week activeDays={stats.activeDays} streak={e.streak} />
          <Chapters enrollment={e} quizzes={stats.quizzes} />
          <ToReview items={stats.toReview} />
        </>
      )}
      <AiSwitch child={child} parentToken={parentToken} />
      {!parentToken && <Disconnect child={child} />}
    </>
  );
}

/** The answer to "is it going well?": on plan or behind, how much is read, when the exam is. */
function Overview({ enrollment: e }: { enrollment: Enrollment }) {
  const th = useTheme();
  const read = e.readChapters.length;
  const total = e.chapters.length;
  const exam = daysUntil(e.examDate);
  // Today's chapter is not late yet.
  const late = e.chapters.filter(
    (c) => c.plannedFor && daysUntil(c.plannedFor) < 0 && !e.readChapters.includes(c.number),
  ).length;
  const done = read === total;
  return (
    <>
      <View style={[styles.status, { backgroundColor: late ? th.blueTint : th.primaryTint }]}>
        <MaterialCommunityIcons
          name={late ? 'calendar-clock' : 'check-circle'}
          size={34}
          color={late ? th.blue : th.primary}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.statusTitle, { color: th.text }]}>
            {done ? 'Knjiga je pročitana' : late ? `${poglavlja(late)} iza plana` : 'Sve ide po planu'}
          </Text>
          <Text style={[styles.body, { color: th.text }]}>
            {exam > 0 ? `Ispit je ${day(e.examDate)}, za ${dana(exam)}.` : `Ispit: ${day(e.examDate)}`}
          </Text>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Pročitano ${read} od ${total} poglavlja`}
          style={[styles.track, { backgroundColor: th.border }]}>
          <View
            style={[styles.fill, { width: `${(read / total) * 100}%`, backgroundColor: th.primary }]}
          />
        </View>
        <Text style={[styles.small, { color: th.textMuted }]}>
          Pročitano {read} od {total} poglavlja
        </Text>
      </View>
    </>
  );
}

const WEEKDAYS = ['ned', 'pon', 'uto', 'sri', 'čet', 'pet', 'sub'];

/** The last seven days, today on the right. */
function Week({ activeDays, streak }: { activeDays: string[]; streak: number }) {
  const th = useTheme();
  const days = [-6, -5, -4, -3, -2, -1, 0].map(inDays);
  const active = days.filter((d) => activeDays.includes(isoDay(d))).length;
  return (
    <View style={{ gap: 12 }}>
      <Heading
        title="Zadnjih 7 dana"
        text={`Aktivno ${active} od 7 dana. Niz: ${dana(streak)}.`}
      />
      <View style={styles.week}>
        {days.map((d) => {
          const on = activeDays.includes(isoDay(d));
          const today = isoDay(d) === isoDay(inDays(0));
          const name = today ? 'danas' : WEEKDAYS[d.getDay()];
          return (
            <View
              key={isoDay(d)}
              accessible
              accessibilityLabel={`${name}: ${on ? 'aktivno' : 'bez čitanja'}`}
              style={styles.weekDay}>
              <View
                style={[
                  styles.dot,
                  on
                    ? { backgroundColor: th.primary, borderColor: th.primary }
                    : { borderColor: th.textMuted },
                ]}>
                {on && <MaterialCommunityIcons name="check-bold" size={20} color={th.onAccent} />}
              </View>
              <Text style={[styles.small, { color: today ? th.text : th.textMuted }]}>{name}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Quiz result for every chapter read so far, then what comes next. */
function Chapters({ enrollment: e, quizzes }: { enrollment: Enrollment; quizzes: ChildStats['quizzes'] }) {
  const th = useTheme();
  const read = e.chapters.filter((c) => e.readChapters.includes(c.number));
  const next = e.chapters.find((c) => !e.readChapters.includes(c.number));
  const final = quizzes.find((q) => q.chapterId === null);
  return (
    <View style={{ gap: 4 }}>
      <Heading title="Poglavlja i kvizovi" text="Najbolji rezultat svakog kviza." />
      {read.map((c) => {
        const quiz = quizzes.find((q) => q.chapterId === c.id);
        const passed = e.masteredChapters.includes(c.number);
        return (
          <Row
            key={c.id}
            icon={passed ? 'star' : 'book-check'}
            color={passed ? th.goldEdge : th.blue}
            title={`${c.number}. ${c.title}`}
            value={quiz ? `${quiz.score}/${quiz.maxScore}` : 'čeka kviz'}
            strong={!!quiz}
          />
        );
      })}
      {next ? (
        <Row
          icon="book-open-variant"
          color={th.textMuted}
          title={`${next.number}. ${next.title}`}
          value={next.plannedFor ? `plan ${day(next.plannedFor)}` : 'sljedeće'}
        />
      ) : (
        <Row
          icon="trophy"
          color={final ? th.goldEdge : th.textMuted}
          title="Završni kviz"
          value={final ? `${final.score}/${final.maxScore}` : 'čeka'}
          strong={!!final}
        />
      )}
    </View>
  );
}

function Row({
  icon,
  color,
  title,
  value,
  strong,
}: {
  icon: 'star' | 'book-check' | 'book-open-variant' | 'trophy';
  color: string;
  title: string;
  value: string;
  strong?: boolean;
}) {
  const th = useTheme();
  return (
    <View accessible style={[styles.row, { borderColor: th.border }]}>
      <MaterialCommunityIcons name={icon} size={26} color={color} />
      <Text style={[styles.rowTitle, { color: th.text }]}>{title}</Text>
      <Text style={strong ? [styles.score, { color: th.text }] : [styles.small, { color: th.textMuted }]}>
        {value}
      </Text>
    </View>
  );
}

const SHOWN = 3;

/** What the child got wrong: something concrete to talk about at home. */
function ToReview({ items }: { items: ChildStats['toReview'] }) {
  const th = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <Heading
        title="Za ponavljanje"
        text={
          items.length
            ? 'Ovo još nije zapamćeno. Razgovarajte o tome, a pitanja će se vratiti i u aplikaciji.'
            : 'Trenutno nema ničega za ponavljanje.'
        }
      />
      {items.slice(0, SHOWN).map((q) => (
        <View key={q.questionId} style={{ gap: 2 }}>
          <Text style={[styles.body, { color: th.text }]}>{q.explanation}</Text>
          <Text style={[styles.small, { color: th.textMuted }]}>{q.chapterNumber}. poglavlje</Text>
        </View>
      ))}
      {items.length > SHOWN && (
        <Text style={[styles.small, { color: th.textMuted }]}>i još {items.length - SHOWN}</Text>
      )}
    </View>
  );
}

function AiSwitch({ child: { student }, parentToken }: { child: ChildProgress; parentToken?: string }) {
  const th = useTheme();
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (enabled: boolean) => api.setAiEnabled(student.id, enabled, parentToken),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['children'] }),
        // on the child's phone the chat tab opens or closes right away
        queryClient.invalidateQueries({ queryKey: ['enrollment'] }),
      ]),
  });
  const on = toggle.isPending ? toggle.variables : student.aiEnabled;
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.aiRow}>
        <Text style={[styles.heading, { color: th.text, flex: 1 }]}>Razgovor sa suputnikom (AI)</Text>
        <Switch
          accessibilityLabel={`Razgovor sa suputnikom za: ${student.displayName}`}
          value={on}
          disabled={toggle.isPending}
          onValueChange={(v) => toggle.mutate(v)}
          trackColor={{ true: th.primary }}
        />
      </View>
      <Text style={[styles.body, { color: th.textMuted }]}>
        Suputnik zna knjigu samo do poglavlja koje je dijete pročitalo i ne piše zadaće. Ime, dob i škola
        nikad se ne šalju AI-u.
      </Text>
      {toggle.isError && (
        <Text accessibilityLiveRegion="polite" style={[styles.small, { color: th.danger }]}>
          Promjena nije spremljena. Pokušajte ponovno.
        </Text>
      )}
    </View>
  );
}

/** The phone's own date pill. A new date plans the unread chapters again. */
function ExamDate({
  studentId,
  examDate,
  parentToken,
}: {
  studentId: Id;
  examDate: string;
  parentToken?: string;
}) {
  const th = useTheme();
  const dark = useColorScheme() === 'dark';
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: (date: string) => api.setExamDate(studentId, date, parentToken),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['children'] }),
        queryClient.invalidateQueries({ queryKey: ['enrollment'] }),
      ]),
  });
  return (
    <View style={{ gap: 4 }}>
      <View style={styles.aiRow}>
        <Text style={[styles.rowTitle, { color: th.text }]}>Datum ispita</Text>
        <DateTimePicker
          value={new Date(`${change.isPending ? change.variables : examDate}T00:00:00`)}
          mode="date"
          display="compact"
          minimumDate={inDays(1)}
          locale="hr-HR"
          accentColor={th.blue}
          themeVariant={dark ? 'dark' : 'light'}
          disabled={change.isPending}
          onValueChange={(_, date) => isoDay(date) !== examDate && change.mutate(isoDay(date))}
        />
      </View>
      {change.isError && (
        <Text accessibilityLiveRegion="polite" style={[styles.small, { color: th.danger }]}>
          Datum nije spremljen. Pokušajte ponovno.
        </Text>
      )}
    </View>
  );
}

function Disconnect({ child: { student } }: { child: ChildProgress }) {
  const th = useTheme();
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: () => api.removeChild(student.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['children'] }),
  });
  const ask = () =>
    Alert.alert(
      `Ukloniti vezu (${student.displayName})?`,
      'Više nećete vidjeti napredak. Ako dijete nema drugog povezanog roditelja, isključuje se i razgovor sa suputnikom. Njegov napredak ostaje spremljen.',
      [
        { text: 'Odustani', style: 'cancel' },
        { text: 'Ukloni', style: 'destructive', onPress: () => remove.mutate() },
      ],
    );
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        disabled={remove.isPending}
        onPress={ask}
        style={({ pressed }) => [styles.remove, pressed && { opacity: 0.5 }]}>
        <MaterialCommunityIcons name="link-off" size={24} color={th.danger} />
        <Text style={[styles.rowTitle, { color: th.danger }]}>Ukloni vezu s djetetom</Text>
      </Pressable>
      {remove.isError && (
        <Text accessibilityLiveRegion="polite" style={[styles.small, { color: th.danger }]}>
          Veza nije uklonjena. Pokušajte ponovno.
        </Text>
      )}
    </View>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  const th = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: th.textMuted }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: font.bold, fontSize: 14, lineHeight: 19 },
  name: { fontFamily: font.black, fontSize: 26 },
  heading: { fontFamily: font.black, fontSize: 21 },
  picker: { flexDirection: 'row', borderRadius: radius, padding: 4, gap: 4 },
  pick: {
    flex: 1,
    minHeight: MIN_TAP,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickText: { fontFamily: font.black, fontSize: 17 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius, padding: 16 },
  statusTitle: { fontFamily: font.black, fontSize: 19 },
  track: { height: 14, borderRadius: 7, overflow: 'hidden' },
  fill: { height: 14, borderRadius: 7 },
  week: { flexDirection: 'row' },
  weekDay: { flex: 1, alignItems: 'center', gap: 6 },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderBottomWidth: 2 },
  rowTitle: { flex: 1, fontFamily: font.bold, fontSize: 17 },
  score: { fontFamily: font.black, fontSize: 19, fontVariant: ['tabular-nums'] },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TAP },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
