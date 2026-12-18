import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as api from '@/api';
import { useSession } from '@/session';
import type { ChatMessage, ChatReply, ChatStatus, Enrollment } from '@/types/lektie';
import { font, radius, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion, useCompanionName } from '@/ui/Companion';
import { NoBook } from '@/ui/NoBook';
import { canListen } from '@/voice/speech';
import { VoicePanel } from '@/voice/VoicePanel';

const MAX_LENGTH = 500;
const SUGGESTIONS = [
  'Što se dogodilo u ovom poglavlju?',
  'Nešto mi nije jasno.',
  'Koji ti je lik najdraži?',
];

/** AI chat with the companion. The API decides what the AI knows (rule 3) and whether the chat is open. */
export default function ChatScreen() {
  const th = useTheme();
  const companion = useCompanionName();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [draft, setDraft] = useState('');
  const [talking, setTalking] = useState(false);
  const [spoken, setSpoken] = useState(false); // the draft came from speech and is worth a second look
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  const { data: e } = useQuery({ queryKey: ['enrollment'], queryFn: api.getEnrollment });
  const { data: messages } = useQuery({
    queryKey: ['chat', e?.id],
    queryFn: () => api.getChat(e!.id),
    enabled: !!e,
  });
  const send = useMutation({
    mutationFn: (content: string) => api.sendChat(e!.id, content),
    onSuccess: (reply: ChatReply) => {
      queryClient.setQueryData<ChatMessage[]>(['chat', e!.id], (old = []) => [...old, ...reply.messages]);
      queryClient.setQueryData<Enrollment>(['enrollment'], (old) => old && { ...old, chat: reply.chat });
    },
    onError: (_, content) => setDraft(content), // give the text back so nothing is lost
  });

  const submit = (text: string) => {
    const content = text.trim();
    if (!content || send.isPending) return;
    // Clear the native field too: otherwise iOS autocorrect puts the sent text back.
    input.current?.clear();
    setDraft('');
    setSpoken(false);
    send.mutate(content);
  };

  if (e === null) return <NoBook />;
  if (!e || !messages)
    return (
      <View style={[styles.center, { backgroundColor: th.background }]}>
        <ActivityIndicator color={th.blue} size="large" />
      </View>
    );

  const chat = e.chat;
  // Names for the speech model: only from what the reader has already seen, so it can't spoil anything.
  const hint = [
    messages.at(-1)?.content.slice(-200),
    e.book.title,
    ...e.chapters.filter((c) => e.readChapters.includes(c.number)).map((c) => c.title),
  ].join('. ');
  // Newest first, because the list is inverted (keeps the latest message at the bottom).
  const shown: (ChatMessage | { id: string; role: 'student' | 'typing'; content: string })[] = [
    ...(send.isPending
      ? [
          { id: 'typing', role: 'typing' as const, content: '' },
          { id: 'pending', role: 'student' as const, content: send.variables },
        ]
      : []),
    ...[...messages].reverse(),
  ];

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <View style={[styles.header, { paddingTop: top + 8, borderColor: th.border }]}>
        <View style={[styles.avatar, { backgroundColor: th.blueTint }]}>
          <Companion size={40} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
            {companion.name}
          </Text>
          <Text style={[styles.small, { color: th.textMuted }]}>{statusLine(chat)}</Text>
        </View>
      </View>

      {!chat.open ? (
        <Closed
          status={chat}
          onMap={() => router.navigate(session?.user.role === 'PARENT' ? '/reading' : '/')}
          onParent={() => router.push('/parents')}
        />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          // The input sits above the floating tab bar; with the keyboard up it sits on the keyboard.
          keyboardVerticalOffset={-(TAB_BAR_SPACE - 8)}>
          <FlatList
            inverted
            data={shown}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.list}
            keyboardDismissMode="interactive"
            renderItem={({ item }) =>
              item.role === 'typing' ? (
                <Bubble mine={false} text={`${companion.name} razmišlja…`} muted />
              ) : (
                <Bubble mine={item.role === 'student'} text={item.content} />
              )
            }
            ListFooterComponent={
              messages.length === 0 ? (
                <Text style={[styles.intro, { color: th.textMuted }]}>
                  Pitaj me bilo što o knjizi do {chat.contextChapter}. poglavlja. Neću ti otkriti
                  što se događa dalje!
                </Text>
              ) : undefined
            }
          />
          {messages.length === 0 && !send.isPending && (
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  onPress={() => submit(s)}
                  style={[styles.suggestion, { borderColor: th.border, borderBottomWidth: th.depth }]}>
                  <Text style={[styles.small, { color: th.blue }]}>{s}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {send.isError && (
            <Text style={[styles.small, styles.error, { color: th.danger }]}>
              Poruka nije poslana. Pokušaj ponovno.
            </Text>
          )}
          {spoken && !!draft && !talking && (
            <Text style={[styles.small, styles.error, { color: th.textMuted }]}>Provjeri tekst pa pošalji.</Text>
          )}
          {talking ? (
            <View style={{ paddingTop: 10, paddingBottom: TAB_BAR_SPACE + 6 }}>
              <VoicePanel
                hint={hint}
                onText={(text) => {
                  setDraft(text.slice(0, MAX_LENGTH));
                  setSpoken(true);
                  setTalking(false);
                }}
                onClose={() => setTalking(false)}
              />
            </View>
          ) : (
            <View style={[styles.inputRow, { paddingBottom: TAB_BAR_SPACE + 6 }]}>
              <TextInput
                ref={input}
                value={draft}
                onChangeText={setDraft}
                placeholder="Napiši poruku…"
                placeholderTextColor={th.textMuted}
                multiline
                maxLength={MAX_LENGTH}
                autoComplete="off"
                accessibilityLabel={`Poruka ${companion.toThem}`}
                style={[
                  styles.input,
                  { color: th.text, borderColor: th.border, backgroundColor: th.surface },
                ]}
              />
              {canListen && !draft && !send.isPending ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Govori umjesto tipkanja"
                  onPress={() => {
                    Keyboard.dismiss();
                    setTalking(true);
                  }}
                  style={[styles.send, { backgroundColor: th.blue }]}>
                  <MaterialCommunityIcons name="microphone" size={26} color={th.onAccent} />
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Pošalji"
                  disabled={!draft.trim() || send.isPending}
                  onPress={() => submit(draft)}
                  style={[
                    styles.send,
                    { backgroundColor: draft.trim() && !send.isPending ? th.blue : th.locked },
                  ]}>
                  <MaterialCommunityIcons name="arrow-up" size={26} color={th.onAccent} />
                </Pressable>
              )}
            </View>
          )}
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

function statusLine(chat: ChatStatus) {
  if (!chat.open) return 'Trenutno ne razgovara';
  const left = chat.remainingToday <= 5 ? ` · još ${chat.remainingToday} poruka danas` : '';
  return `Zna knjigu do ${chat.contextChapter}. poglavlja${left}`;
}

const CLOSED: Record<
  Extract<ChatStatus, { open: false }>['reason'],
  { title: string; text: string }
> = {
  AI_DISABLED: {
    title: 'Razgovor još nije uključen',
    text: 'Zamoli roditelja da ga uključi.',
  },
  NOTHING_READ: {
    title: 'Prvo pročitaj 1. poglavlje',
    text: 'Kad ga pročitaš, možemo razgovarati o njemu.',
  },
  DAILY_LIMIT: {
    title: 'Za danas smo dosta pričali',
    text: 'Odmori malo, pa nastavljamo sutra!',
  },
};

function Closed({
  status,
  onMap,
  onParent,
}: {
  status: Extract<ChatStatus, { open: false }>;
  onMap: () => void;
  onParent: () => void;
}) {
  const th = useTheme();
  const { title, text } = CLOSED[status.reason];
  return (
    <View style={[styles.center, { paddingBottom: TAB_BAR_SPACE }]}>
      <Companion size={96} />
      <Text style={[styles.closedTitle, { color: th.text }]}>{title}</Text>
      <Text style={[styles.body, { color: th.textMuted, textAlign: 'center' }]}>{text}</Text>
      {status.reason === 'NOTHING_READ' && (
        <Button label="Na putovanje" onPress={onMap} style={{ alignSelf: 'stretch' }} />
      )}
      {status.reason === 'AI_DISABLED' && (
        <Button tone="blue" label="Za roditelje" onPress={onParent} style={{ alignSelf: 'stretch' }} />
      )}
    </View>
  );
}

function Bubble({ mine, text, muted }: { mine: boolean; text: string; muted?: boolean }) {
  const th = useTheme();
  return (
    <View
      style={[
        styles.bubble,
        { borderBottomWidth: th.depth },
        mine
          ? { alignSelf: 'flex-end', backgroundColor: th.blueDeep, borderColor: th.blueEdge }
          : { alignSelf: 'flex-start', backgroundColor: th.background, borderColor: th.border },
      ]}>
      <Text
        style={[
          styles.body,
          { color: mine ? th.onAccent : muted ? th.textMuted : th.text },
        ]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  title: { fontFamily: font.black, fontSize: 21 },
  small: { fontFamily: font.bold, fontSize: 15 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  list: { padding: 16, gap: 10 },
  intro: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, textAlign: 'center', padding: 16 },
  bubble: {
    maxWidth: '82%',
    borderWidth: 2,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  suggestions: { paddingHorizontal: 16, gap: 8, alignItems: 'flex-start' },
  suggestion: {
    borderWidth: 2,
    borderRadius: radius,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  error: { paddingHorizontal: 16, paddingTop: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 16, paddingTop: 10 },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderWidth: 2,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: font.regular,
    fontSize: 17,
  },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  closedTitle: { fontFamily: font.black, fontSize: 24, textAlign: 'center' },
});
