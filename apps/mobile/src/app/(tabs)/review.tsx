import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import * as api from '@/api';
import { font, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { NoBook } from '@/ui/NoBook';
import { ReviewIcon } from '@/ui/TabIcons';

/** Missed questions come back here (rule 2). */
export default function ReviewScreen() {
  const th = useTheme();
  const router = useRouter();
  const { data: e } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });
  if (e === null) return <NoBook />;
  const due = e?.reviewDue ?? 0;
  return (
    <View style={[styles.root, { backgroundColor: th.background }]}>
      <ReviewIcon size={110} />
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        {due ? `${due} ${due === 1 ? 'pitanje te čeka' : due < 5 ? 'pitanja te čekaju' : 'pitanja te čeka'}` : 'Sve je ponovljeno!'}
      </Text>
      <Text style={[styles.text, { color: th.textMuted }]}>
        {due
          ? 'Ovo su pitanja koja si prije promašio/la. Kad ih riješiš, bolje ćeš zapamtiti knjigu.'
          : 'Kad u kvizu nešto promašiš, to se vrati ovdje.'}
      </Text>
      {due > 0 && (
        <Button
          label="Ponovi"
          style={{ alignSelf: 'stretch' }}
          onPress={() => router.push({ pathname: '/quiz', params: { kind: 'review' } })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32, paddingBottom: 140 },
  title: { fontFamily: font.black, fontSize: 26, textAlign: 'center' },
  text: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, textAlign: 'center' },
});
