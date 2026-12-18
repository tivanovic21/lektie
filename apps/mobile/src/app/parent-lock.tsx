import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { Children } from '@/parent/Children';
import { PinInput } from '@/parent/PinInput';
import { useSession } from '@/session';
import { font, MIN_TAP, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

/**
 * The parent area on the child's phone, behind a PIN. The first time (or when the PIN is forgotten)
 * a parent logs in with their own account and picks the PIN. The parent's token lives only in this
 * screen's state: leaving the screen or the app locks it again.
 */
export default function ParentLockScreen() {
  const th = useTheme();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { data: session } = useSession();
  const [parentToken, setParentToken] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const { data: lock, error, refetch } = useQuery({
    queryKey: ['parentLock'],
    queryFn: api.getParentLock,
    staleTime: 0,
  });
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Lock when the app goes to the background, also halfway through picking a PIN.
  const [locks, setLocks] = useState(0);
  const lockInBackground = useCallback(
    (view: unknown) => {
      if (!view) return;
      const sub = AppState.addEventListener('change', (state) => {
        if (state !== 'background') return;
        setParentToken(null);
        setLocks((n) => n + 1);
      });
      return () => sub.remove();
    },
    [],
  );

  return (
    <View ref={lockInBackground} style={{ flex: 1, backgroundColor: th.background }}>
      <View style={[styles.bar, { paddingTop: top + 4, borderColor: th.border }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={parentToken ? 'Zaključaj i zatvori' : 'Zatvori'}
          onPress={leave}
          style={styles.close}>
          <MaterialCommunityIcons name={parentToken ? 'lock' : 'close'} size={28} color={th.textMuted} />
          {parentToken && <Text style={[styles.barAction, { color: th.textMuted }]}>Zaključaj</Text>}
        </Pressable>
        <Text accessibilityRole="header" style={[styles.barTitle, { color: th.text }]}>
          Za roditelje
        </Text>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.content, { paddingBottom: bottom + 24 }]}>
        {parentToken ? (
          <Children parentToken={parentToken} onlyChild={session?.user.id} />
        ) : error ? (
          <>
            <Text style={[styles.body, { color: th.text }]}>Nešto je pošlo krivo.</Text>
            <Button label="Pokušaj ponovno" onPress={() => refetch()} />
          </>
        ) : !lock ? (
          <ActivityIndicator color={th.blue} size="large" />
        ) : lock.pinSet && !forgot ? (
          <EnterPin onUnlock={setParentToken} onForgot={() => setForgot(true)} />
        ) : (
          <SetUpPin
            key={locks}
            onDone={(token) => {
              setForgot(false);
              setParentToken(token);
              refetch();
            }}
          />
        )}
      </ScrollView>
    </View>
  );
}

function EnterPin({ onUnlock, onForgot }: { onUnlock: (token: string) => void; onForgot: () => void }) {
  const unlock = useMutation({
    mutationFn: api.unlockParent,
    onSuccess: (parent) => onUnlock(parent.token),
    onError: wrong,
  });
  return (
    <>
      <Intro title="Unesite PIN" text="Ovdje roditelji vide napredak i uključuju razgovor s Hlapićem." />
      <PinInput label="PIN, 4 znamenke" disabled={unlock.isPending} onComplete={unlock.mutate} />
      <ErrorText error={unlock.error?.message} />
      <Button tone="neutral" label="Zaboravljen PIN" onPress={onForgot} />
    </>
  );
}

/** Parent account -> new PIN -> the same PIN again. */
function SetUpPin({ onDone }: { onDone: (token: string) => void }) {
  const th = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState<string | null>(null);
  const [mismatch, setMismatch] = useState(false);

  const login = useMutation({
    mutationFn: async () => {
      const parent = await api.login(username, password);
      if (parent.user.role !== 'PARENT') throw new Error('Prijavite se roditeljskim računom.');
      return parent.token;
    },
    onError: wrong,
  });
  const save = useMutation({
    mutationFn: (value: string) => api.setParentPin(value, login.data!),
    onSuccess: () => onDone(login.data!),
    onError: wrong,
  });

  if (!login.data) {
    const ready = username.trim() && password && !login.isPending;
    const field = [styles.input, { color: th.text, borderColor: th.border, backgroundColor: th.surface }];
    // No autofill hints: iOS must not save the parent's password on the child's phone.
    const noSave = { autoComplete: 'off', textContentType: 'oneTimeCode' } as const;
    return (
      <>
        <Intro
          title="Postavite PIN"
          text="Prijavite se svojim roditeljskim računom, pa odaberite PIN za ovaj mobitel."
        />
        <View style={{ gap: 12 }}>
          <TextInput
            {...noSave}
            value={username}
            onChangeText={setUsername}
            placeholder="Korisničko ime roditelja"
            placeholderTextColor={th.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            style={field}
          />
          <TextInput
            {...noSave}
            value={password}
            onChangeText={setPassword}
            placeholder="Lozinka"
            placeholderTextColor={th.textMuted}
            secureTextEntry
            returnKeyType="go"
            onSubmitEditing={() => ready && login.mutate()}
            style={field}
          />
        </View>
        <ErrorText error={login.error?.message} />
        <Button label="Dalje" disabled={!ready} onPress={() => login.mutate()} />
      </>
    );
  }

  return pin === null ? (
    <>
      <Intro title="Odaberite PIN" text="4 znamenke koje dijete ne zna." />
      <PinInput
        key="choose"
        label="Novi PIN, 4 znamenke"
        onComplete={(value) => {
          setMismatch(false);
          setPin(value);
        }}
      />
      <ErrorText error={mismatch ? 'PIN-ovi nisu isti. Odaberite ponovno.' : undefined} />
    </>
  ) : (
    <>
      <Intro title="Ponovite PIN" text="Upišite isti PIN još jednom." />
      <PinInput
        key="confirm"
        label="Ponovite PIN, 4 znamenke"
        disabled={save.isPending}
        onComplete={(value) => {
          if (value === pin) return save.mutate(value);
          wrong();
          setMismatch(true);
          setPin(null);
        }}
      />
      <ErrorText error={save.error ? 'PIN nije spremljen. Pokušajte ponovno.' : undefined} />
    </>
  );
}

const wrong = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
};

function Intro({ title, text }: { title: string; text: string }) {
  const th = useTheme();
  return (
    <View style={styles.intro}>
      <View style={[styles.badge, { backgroundColor: th.blueTint }]}>
        <MaterialCommunityIcons name="lock" size={40} color={th.blue} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, styles.centered, { color: th.textMuted }]}>{text}</Text>
    </View>
  );
}

function ErrorText({ error }: { error?: string }) {
  const th = useTheme();
  if (!error) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={[styles.error, { color: th.danger }]}>
      {error}
    </Text>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, paddingBottom: 4 },
  close: {
    position: 'absolute',
    left: 8,
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: MIN_TAP,
    minHeight: MIN_TAP,
    paddingHorizontal: 10,
  },
  barTitle: { fontFamily: font.black, fontSize: 19, lineHeight: MIN_TAP },
  barAction: { fontFamily: font.black, fontSize: 15 },
  content: { padding: 20, gap: 20 },
  intro: { alignItems: 'center', gap: 6, paddingTop: 12 },
  badge: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  title: { fontFamily: font.black, fontSize: 26 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  centered: { textAlign: 'center' },
  error: { fontFamily: font.bold, fontSize: 15, textAlign: 'center' },
  input: {
    minHeight: 54,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radius,
    paddingHorizontal: 16,
    fontFamily: font.regular,
    fontSize: 17,
  },
});
