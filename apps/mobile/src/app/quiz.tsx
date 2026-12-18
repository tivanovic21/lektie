import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { Exercise } from '@/quiz/Exercise';
import type { Answer, AnswerResult, AttemptResult, NewAttempt } from '@/types/lektie';
import { font, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

const buzz = (type: Haptics.NotificationFeedbackType) =>
  Haptics.notificationAsync(type).catch(() => {});

/** Quiz player for a chapter quiz, review or the final quiz: /quiz?kind=chapter&chapterId=... */
export default function Quiz() {
  const th = useTheme();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ kind: NewAttempt['kind']; chapterId?: string }>();
  const newAttempt: NewAttempt =
    params.kind === 'chapter' ? { kind: 'chapter', chapterId: params.chapterId! } : { kind: params.kind };

  const { data: enrollment } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });
  // Starting an attempt creates it on the server: run it once per screen, never refetch.
  const { data: attempt, error } = useQuery({
    queryKey: ['attempt', params.kind, params.chapterId],
    queryFn: () => api.startAttempt(enrollment!.id, newAttempt),
    enabled: !!enrollment,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>();
  const [result, setResult] = useState<AnswerResult>();
  const [done, setDone] = useState<AttemptResult>();

  const check = useMutation({
    mutationFn: () => api.answerQuestion(attempt!.id, attempt!.questions[index].id, answer!),
    onSuccess: (r) => {
      buzz(r.correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
      setResult(r);
    },
  });
  const finish = useMutation({
    mutationFn: () => api.finishAttempt(attempt!.id),
    onSuccess: (r) => {
      queryClient.setQueryData(['enrollment'], r.enrollment);
      if (r.passed) buzz(Haptics.NotificationFeedbackType.Success);
      setDone(r);
    },
  });

  const next = () => {
    if (index + 1 === attempt!.questions.length) return finish.mutate();
    setIndex(index + 1);
    setAnswer(undefined);
    setResult(undefined);
  };
  const close = () =>
    Alert.alert('Prekinuti kviz?', 'Ovaj kviz neće se spremiti.', [
      { text: 'Nastavi kviz', style: 'cancel' },
      { text: 'Prekini', style: 'destructive', onPress: () => router.back() },
    ]);

  if (done) return <Done result={done} onClose={() => router.back()} />;
  if (error || check.error || finish.error)
    return (
      <View style={[styles.center, { backgroundColor: th.background }]}>
        <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
        <Button label="Natrag" onPress={() => router.back()} />
      </View>
    );
  if (!attempt)
    return (
      <View style={[styles.center, { backgroundColor: th.background }]}>
        <ActivityIndicator color={th.blue} size="large" />
      </View>
    );

  const q = attempt.questions[index];
  const progress = (index + (result ? 1 : 0)) / attempt.questions.length;

  return (
    <View style={{ flex: 1, backgroundColor: th.background, paddingTop: top + 8 }}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Prekini kviz"
          onPress={close}
          style={styles.close}>
          <MaterialCommunityIcons name="close" size={30} color={th.textMuted} />
        </Pressable>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Pitanje ${index + 1} od ${attempt.questions.length}`}
          style={[styles.track, { backgroundColor: th.border }]}>
          <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: th.primary }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.prompt, { color: th.text }]}>
          {q.prompt}
        </Text>
        <Exercise key={q.id} question={q} onAnswer={setAnswer} result={result} />
      </ScrollView>

      {result ? (
        <View
          style={[
            styles.feedback,
            {
              paddingBottom: bottom + 16,
              backgroundColor: result.correct ? th.primaryTint : th.dangerTint,
            },
          ]}>
          <View style={styles.row}>
            <MaterialCommunityIcons
              name={result.correct ? 'check-circle' : 'close-circle'}
              size={30}
              color={result.correct ? th.primaryEdge : th.dangerEdge}
            />
            <Text
              accessibilityLiveRegion="polite"
              style={[styles.verdict, { color: result.correct ? th.primaryEdge : th.dangerEdge }]}>
              {result.correct ? 'Točno!' : 'Nije baš točno'}
            </Text>
          </View>
          <Text style={[styles.body, { color: th.text }]}>{result.explanation}</Text>
          {result.refs.length > 0 && (
            <View style={styles.row}>
              <MaterialCommunityIcons name="book-open-variant" size={20} color={th.textMuted} />
              <Text style={[styles.ref, { color: th.textMuted }]}>
                {result.correct
                  ? `Iz ${result.refs.map((r) => `${r.chapterNumber}.`).join(' i ')} poglavlja`
                  : `Ponovno pročitaj: ${result.refs.map((r) => `${r.chapterNumber}. poglavlje`).join(', ')}`}
              </Text>
            </View>
          )}
          <Button
            tone={result.correct ? 'primary' : 'danger'}
            label={index + 1 === attempt.questions.length ? 'Završi' : 'Dalje'}
            disabled={finish.isPending}
            onPress={next}
          />
        </View>
      ) : (
        <View style={[styles.footer, { paddingBottom: bottom + 16, borderColor: th.border }]}>
          <Button
            label="Provjeri"
            disabled={!answer || check.isPending}
            onPress={() => check.mutate()}
          />
        </View>
      )}
    </View>
  );
}

function Done({ result, onClose }: { result: AttemptResult; onClose: () => void }) {
  const th = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.center, { backgroundColor: th.background, paddingBottom: bottom + 24 }]}>
      <MaterialCommunityIcons
        name={result.passed ? 'trophy' : 'book-open-page-variant'}
        size={110}
        color={result.passed ? th.gold : th.blue}
      />
      <Text accessibilityRole="header" style={[styles.doneTitle, { color: th.text }]}>
        {result.passed ? 'Bravo!' : 'Skoro!'}
      </Text>
      <View style={[styles.score, { borderColor: result.passed ? th.gold : th.border }]}>
        <Text style={[styles.scoreText, { color: th.text }]}>
          Točno {result.score} od {result.maxScore}
        </Text>
      </View>
      <Text style={[styles.body, { color: th.textMuted, textAlign: 'center' }]}>
        {result.score === result.maxScore
          ? 'Sve točno! Ovo stvarno znaš.'
          : result.passed
            ? 'Odlično ti ide. Pitanja koja si promašio/la vratit će se u ponavljanju.'
            : 'Ponovno pročitaj dijelove koje ti je kviz pokazao, pa pokušaj opet.'}
      </Text>
      <Button label="Nastavi" onPress={onClose} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 16, borderRadius: 8, overflow: 'hidden' },
  fill: { height: 16, borderRadius: 8 },
  content: { padding: 20, gap: 20, paddingBottom: 40 },
  prompt: { fontFamily: font.black, fontSize: 23, lineHeight: 30 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedback: { padding: 20, gap: 12, borderTopLeftRadius: radius, borderTopRightRadius: radius },
  verdict: { fontFamily: font.black, fontSize: 24 },
  ref: { flex: 1, fontFamily: font.bold, fontSize: 15 },
  footer: { padding: 20, borderTopWidth: 2 },
  doneTitle: { fontFamily: font.black, fontSize: 34 },
  score: { borderWidth: 2, borderBottomWidth: 4, borderRadius: radius, paddingHorizontal: 20, paddingVertical: 12 },
  scoreText: { fontFamily: font.black, fontSize: 20 },
});
