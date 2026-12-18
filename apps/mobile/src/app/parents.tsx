import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { CodeInput } from '@/parent/CodeInput';
import { ErrorText, Intro, ScreenBar } from '@/parent/parts';
import { font, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

/**
 * On the child's phone: who is connected, and typing in a parent's one-time code. The child sees whose
 * code it is before connecting. Only the parent can disconnect.
 */
export default function Parents() {
  const th = useTheme();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: parents } = useQuery({ queryKey: ['parents'], queryFn: api.getParents });
  const check = useMutation({
    mutationFn: api.checkLinkCode,
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    },
  });
  const link = useMutation({
    mutationFn: api.linkParent,
    onSuccess: (linked) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      queryClient.setQueryData(['parents'], linked);
      check.reset();
    },
  });
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScreenBar title="Moji roditelji" onClose={leave} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.content, { paddingBottom: bottom + 24 }]}>
        {check.data ? (
          <>
            <Intro
              icon="account-question"
              title={`Je li ${check.data.displayName} tvoj roditelj?`}
              text="Vidjet će tvoj napredak i moći će uključiti razgovor sa suputnikom. Ako ne znaš tko je to, odaberi Ne."
            />
            <ErrorText error={link.error?.message} />
            <View style={{ gap: 12 }}>
              <Button
                label="Da, poveži nas"
                disabled={link.isPending}
                onPress={() => link.mutate(check.variables!)}
              />
              <Button
                tone="neutral"
                label="Ne"
                onPress={() => {
                  link.reset();
                  check.reset();
                }}
              />
            </View>
          </>
        ) : link.isSuccess ? (
          <>
            <Intro icon="check-bold" title="Povezani ste!" text="Roditelj sada vidi kako ti ide čitanje." />
            <Button label="Super" onPress={leave} />
          </>
        ) : (
          <>
            <Intro
              icon="account-supervisor"
              title="Upiši kod"
              text="Roditelj u svojoj aplikaciji odabere „Dodaj dijete” i dobije kod od 6 brojki."
            />
            <CodeInput
              label="Kod roditelja, 6 brojki"
              length={6}
              disabled={check.isPending}
              onComplete={(code) => check.mutate(code)}
            />
            <ErrorText error={check.error?.message} />
            {!!parents?.length && (
              <View style={{ gap: 12 }}>
                <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
                  Povezani roditelji
                </Text>
                {parents.map((p) => (
                  <View key={p.id} accessible style={styles.row}>
                    <MaterialCommunityIcons name="check-circle" size={26} color={th.primary} />
                    <Text style={[styles.name, { color: th.text }]}>{p.displayName}</Text>
                  </View>
                ))}
                <Button
                  tone="neutral"
                  label="Za roditelje (PIN)"
                  onPress={() => router.push('/parent-lock')}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  heading: { fontFamily: font.black, fontSize: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: font.bold, fontSize: 17 },
});
