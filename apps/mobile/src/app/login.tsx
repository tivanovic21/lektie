import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { saveSession } from '@/session';
import { font, radius, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion } from '@/ui/Companion';

/** Students and parents log in here; teachers and editors use Lektie Studio on the web. */
export default function Login() {
  const th = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const login = useMutation({
    mutationFn: async () => {
      const session = await api.login(username, password);
      if (session.user.role !== 'STUDENT' && session.user.role !== 'PARENT')
        throw new Error('Ova aplikacija je za učenike i roditelje. Učitelji koriste Lektie Studio.');
      await saveSession(session);
      return session;
    },
    onSuccess: (session) => queryClient.setQueryData(['session'], session),
  });
  const ready = username.trim() && password && !login.isPending;

  const field = [styles.input, { color: th.text, borderColor: th.border, backgroundColor: th.surface }];
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: th.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: top + 40, paddingBottom: bottom + 24 }]}>
        <View style={styles.hero}>
          <Companion size={110} />
          <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
            Lektie
          </Text>
          <Text style={[styles.tagline, { color: th.textMuted }]}>Pročitaj. Zapamti. Položi.</Text>
        </View>

        <View style={{ gap: 12 }}>
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Korisničko ime"
            placeholderTextColor={th.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
            autoComplete="username"
            returnKeyType="next"
            style={field}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Lozinka"
            placeholderTextColor={th.textMuted}
            secureTextEntry
            textContentType="password"
            autoComplete="password"
            returnKeyType="go"
            onSubmitEditing={() => ready && login.mutate()}
            style={field}
          />
          {login.error && (
            <Text accessibilityLiveRegion="polite" style={[styles.error, { color: th.danger }]}>
              {login.error.message}
            </Text>
          )}
          <Button label="Prijava" disabled={!ready} onPress={() => login.mutate()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 24, gap: 32, justifyContent: 'center' },
  hero: { alignItems: 'center', gap: 6 },
  title: { fontFamily: font.black, fontSize: 40, marginTop: 8 },
  tagline: { fontFamily: font.bold, fontSize: 17 },
  input: {
    minHeight: 54,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radius,
    paddingHorizontal: 16,
    fontFamily: font.regular,
    fontSize: 17,
  },
  error: { fontFamily: font.bold, fontSize: 15, textAlign: 'center' },
});
