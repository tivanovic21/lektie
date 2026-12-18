import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { ErrorText, Intro, ScreenBar } from '@/parent/parts';
import type { ChildProgress } from '@/types/lektie';
import { font, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

const STEPS = [
  'Dijete u svojoj aplikaciji otvori Profil, pa „Moji roditelji”.',
  'Upiše ovaj kod.',
  'Potvrdi vaše ime i gotovo.',
];

/** On the parent's phone: shows a one-time code and waits until the child has typed it in. */
export default function AddChild() {
  const th = useTheme();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [before] = useState(() =>
    queryClient.getQueryData<ChildProgress[]>(['children'])?.map((c) => c.student.id),
  );
  const { data: link, error, isFetching, refetch } = useQuery({
    queryKey: ['linkCode'],
    queryFn: api.createLinkCode,
    // every call makes a new code, so only the button may ask for another one
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
  const { data: children } = useQuery({
    queryKey: ['children'],
    queryFn: () => api.getChildren(),
    refetchInterval: 3000,
  });
  const added = before && children?.find((c) => !before.includes(c.student.id));
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/parent'));

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScreenBar title="Dodaj dijete" onClose={leave} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom + 24 }]}>
        {added ? (
          <>
            <Intro
              icon="check-bold"
              title={`Povezano: ${added.student.displayName}`}
              text="Sada vidite napredak i možete uključiti razgovor s Hlapićem."
            />
            <Button label="Gotovo" onPress={leave} />
          </>
        ) : (
          <>
            <Intro icon="link-variant" title="Kod za povezivanje" text="Vrijedi jednom, za jedno dijete." />
            {link ? (
              <View style={[styles.code, { backgroundColor: th.surface, borderColor: th.border }]}>
                <Text
                  accessibilityLabel={`Kod: ${link.code.split('').join(' ')}`}
                  style={[styles.digits, { color: th.text }]}>
                  {link.code.slice(0, 3)} {link.code.slice(3)}
                </Text>
                <Text style={[styles.small, { color: th.textMuted }]}>
                  Vrijedi do {time(link.expiresAt)}
                </Text>
              </View>
            ) : (
              !error && <ActivityIndicator color={th.blue} size="large" />
            )}
            <ErrorText error={error ? 'Kod nije stigao. Pokušajte ponovno.' : undefined} />
            <View style={{ gap: 12 }}>
              {STEPS.map((step, i) => (
                <View key={step} style={styles.step}>
                  <Text style={[styles.number, { color: th.blue }]}>{i + 1}.</Text>
                  <Text style={[styles.body, { color: th.text }]}>{step}</Text>
                </View>
              ))}
            </View>
            <Button tone="neutral" label="Novi kod" disabled={isFetching} onPress={() => refetch()} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** "14:05" */
const time = (iso: string) => {
  const d = new Date(iso);
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
};

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  code: { borderWidth: 2, borderRadius: radius, paddingVertical: 18, alignItems: 'center', gap: 4 },
  digits: { fontFamily: font.black, fontSize: 48, letterSpacing: 4, fontVariant: ['tabular-nums'] },
  small: { fontFamily: font.bold, fontSize: 15 },
  step: { flexDirection: 'row', gap: 10 },
  number: { fontFamily: font.black, fontSize: 17, lineHeight: 24, width: 22 },
  body: { flex: 1, fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
});
