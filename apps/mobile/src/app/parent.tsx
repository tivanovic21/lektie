import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ComponentProps } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { dana, day, daysUntil } from '@/dates';
import { logout, useSession } from '@/session';
import type { ChildProgress, Enrollment } from '@/types/lektie';
import { font, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

/** Parent home: each linked child's progress and the switch that turns the AI chat on (rule 5). */
export default function Parent() {
  const th = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: children, error, refetch } = useQuery({
    queryKey: ['children'],
    queryFn: api.getChildren,
  });

  return (
    <ScrollView
      style={{ backgroundColor: th.surface }}
      contentContainerStyle={[styles.content, { paddingTop: top + 16, paddingBottom: bottom + 24 }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        Bok, {session?.user.displayName}!
      </Text>
      <Text style={[styles.body, { color: th.textMuted }]}>Ovako napreduje čitanje lektire.</Text>

      {error ? (
        <View style={{ gap: 12 }}>
          <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
          <Button label="Pokušaj ponovno" onPress={() => refetch()} />
        </View>
      ) : !children ? (
        <ActivityIndicator color={th.blue} size="large" />
      ) : children.length === 0 ? (
        <Text style={[styles.body, { color: th.text }]}>
          Još nemate povezano dijete. Zamolite učitelja da vas poveže.
        </Text>
      ) : (
        children.map((c) => <ChildCard key={c.student.id} child={c} />)
      )}

      <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
    </ScrollView>
  );
}

function ChildCard({ child: { student, enrollment: e } }: { child: ChildProgress }) {
  const th = useTheme();
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (enabled: boolean) => api.setAiEnabled(student.id, enabled),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['children'] }),
  });
  const aiOn = toggle.isPending ? toggle.variables : student.aiEnabled;

  return (
    <View style={[styles.card, { backgroundColor: th.background, borderColor: th.border }]}>
      <View style={{ gap: 2 }}>
        <Text style={[styles.name, { color: th.text }]}>{student.displayName}</Text>
        <Text style={[styles.body, { color: th.textMuted }]}>{e ? e.book.title : 'Još nije odabrana knjiga.'}</Text>
      </View>

      {e && <Progress enrollment={e} />}

      <View style={[styles.aiRow, { borderColor: th.border }]}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.aiTitle, { color: th.text }]}>Razgovor s Hlapićem (AI)</Text>
          <Text style={[styles.small, { color: th.textMuted }]}>
            Hlapić zna knjigu samo do poglavlja koje je dijete pročitalo i ne piše zadaće. Ime, dob i
            škola nikad se ne šalju AI-u.
          </Text>
        </View>
        <Switch
          accessibilityLabel={`Razgovor s Hlapićem za ${student.displayName}`}
          value={aiOn}
          disabled={toggle.isPending}
          onValueChange={(v) => toggle.mutate(v)}
          trackColor={{ true: th.primary }}
        />
      </View>
      {toggle.isError && (
        <Text style={[styles.small, { color: th.danger }]}>Promjena nije spremljena. Pokušajte ponovno.</Text>
      )}
    </View>
  );
}

function Progress({ enrollment: e }: { enrollment: Enrollment }) {
  const th = useTheme();
  const exam = daysUntil(e.examDate);
  const read = e.readChapters.length;
  const total = e.chapters.length;
  return (
    <>
      <View style={{ gap: 6 }}>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Pročitano ${read} od ${total} poglavlja`}
          style={[styles.track, { backgroundColor: th.border }]}>
          <View style={[styles.fill, { width: `${(read / total) * 100}%`, backgroundColor: th.primary }]} />
        </View>
        <Text style={[styles.small, { color: th.textMuted }]}>
          Pročitano {read} od {total} poglavlja
        </Text>
      </View>

      <View style={styles.stats}>
        <Stat icon="star" color={th.goldEdge} label="Riješeni kvizovi" value={`${e.masteredChapters.length}/${total}`} />
        <Stat icon="fire" color={th.streak} label="Niz" value={dana(e.streak)} />
        <Stat icon="cards" color={th.blue} label="Za ponavljanje" value={String(e.reviewDue)} />
        <Stat
          icon="calendar-star"
          color={exam <= 3 ? th.danger : th.blue}
          label={`Ispit ${day(e.examDate)}`}
          value={exam > 0 ? `za ${dana(exam)}` : 'danas'}
        />
      </View>
    </>
  );
}

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

function Stat({ icon, color, label, value }: { icon: IconName; color: string; label: string; value: string }) {
  const th = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.stat, { borderColor: th.border }]}>
      <MaterialCommunityIcons name={icon} size={24} color={color} />
      <Text style={[styles.statValue, { color: th.text }]}>{value}</Text>
      <Text style={[styles.small, { color: th.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 16 },
  title: { fontFamily: font.black, fontSize: 30 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: font.bold, fontSize: 14, lineHeight: 19 },
  card: { borderWidth: 2, borderBottomWidth: 4, borderRadius: radius, padding: 18, gap: 16 },
  name: { fontFamily: font.black, fontSize: 24 },
  track: { height: 14, borderRadius: 7, overflow: 'hidden' },
  fill: { height: 14, borderRadius: 7 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, borderWidth: 2, borderRadius: radius, padding: 12, gap: 2 },
  statValue: { fontFamily: font.black, fontSize: 19 },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 2, paddingTop: 16 },
  aiTitle: { fontFamily: font.black, fontSize: 18 },
});
