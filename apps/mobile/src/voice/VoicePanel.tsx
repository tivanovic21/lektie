import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream, type AudioStreamBuffer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { font, MIN_TAP, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { loudness, RATE } from '@/voice/pcm';
import { coolDown, downloadModel, hasModel, MODEL_MB, toText, warmUp } from '@/voice/speech';

const MAX_SECONDS = 30; // what Whisper hears in one go

type Phase = 'starting' | 'noModel' | 'downloading' | 'listening' | 'thinking' | 'noPermission' | 'failed';

/**
 * Takes the place of the text box while the reader talks. Starts listening right away and gives back text,
 * which the reader checks before sending. Leaving the screen or the app stops the microphone.
 */
export function VoicePanel({
  hint,
  onText,
  onClose,
}: {
  hint: string;
  onText: (text: string) => void;
  onClose: () => void;
}) {
  const th = useTheme();
  const [phase, setPhase] = useState<Phase>('starting');
  const [problem, setProblem] = useState('');
  const [progress, setProgress] = useState(0);
  const [heard, setHeard] = useState({ seconds: 0, level: 0 });
  const buffers = useRef<AudioStreamBuffer[]>([]);
  const listening = useRef(false);
  const open = useRef(true);
  const download = useRef<AbortController>(null);

  const { stream } = useAudioStream({
    sampleRate: RATE,
    channels: 1,
    encoding: 'int16',
    onBuffer: (buffer) => {
      if (!listening.current) return;
      buffers.current.push(buffer);
      const seconds = buffers.current.reduce((n, b) => n + b.data.byteLength / 2 / b.sampleRate, 0);
      setHeard({ seconds, level: Math.min(1, loudness(new Int16Array(buffer.data)) * 8) });
      if (seconds >= MAX_SECONDS) finish();
    },
  });

  const fail = (text: string) => {
    if (!open.current) return;
    setProblem(text);
    setPhase('failed');
  };

  const stopMicrophone = () => {
    listening.current = false;
    try {
      stream.stop();
    } catch {
      // already released together with the screen
    }
    setAudioModeAsync({ allowsRecording: false }).catch(() => {});
  };

  const listen = async () => {
    if (!hasModel()) return setPhase('noModel');
    setPhase('starting');
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!open.current) return;
      if (!granted) return setPhase('noPermission');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      buffers.current = [];
      setHeard({ seconds: 0, level: 0 });
      await stream.start();
      if (!open.current) return stopMicrophone();
      listening.current = true;
      Haptics.selectionAsync().catch(() => {});
      setPhase('listening');
      warmUp().catch(() => {}); // a real problem shows up in finish()
    } catch {
      stopMicrophone();
      fail('Mikrofon se nije uključio.');
    }
  };

  const finish = async () => {
    if (!listening.current) return;
    stopMicrophone();
    Haptics.selectionAsync().catch(() => {});
    setPhase('thinking');
    const sound = buffers.current;
    buffers.current = [];
    try {
      const text = await toText(
        sound.map((b) => b.data),
        sound[0]?.sampleRate ?? RATE,
        hint,
      );
      if (!open.current) return;
      if (text) onText(text);
      else fail('Ništa se nije čulo. Priđi bliže mobitelu.');
    } catch {
      fail('Govor se nije uspio pretvoriti u tekst.');
    }
  };

  const getModel = async () => {
    setProgress(0);
    setPhase('downloading');
    download.current = new AbortController();
    try {
      await downloadModel((p) => open.current && setProgress(p), download.current.signal);
      if (open.current) await listen();
    } catch {
      fail('Preuzimanje nije uspjelo. Provjeri internet.');
    }
  };

  const latest = useRef({ listen, stopMicrophone, onClose });
  latest.current = { listen, stopMicrophone, onClose };
  useFocusEffect(
    useCallback(() => {
      open.current = true;
      latest.current.listen();
      const app = AppState.addEventListener('change', (state) => {
        if (state === 'background') latest.current.onClose();
      });
      return () => {
        open.current = false;
        app.remove();
        download.current?.abort();
        buffers.current = [];
        latest.current.stopMicrophone();
        coolDown().catch(() => {});
        latest.current.onClose();
      };
    }, []),
  );

  if (phase === 'listening' || phase === 'starting')
    return (
      <View style={styles.row}>
        <RoundButton icon="close" label="Odustani" color={th.surface} ink={th.textMuted} onPress={onClose} />
        <View style={[styles.meter, { backgroundColor: th.blueTint, borderColor: th.blue }]}>
          <View style={styles.bars}>
            {[0.5, 0.8, 1, 0.7, 0.4].map((share, i) => (
              <View key={i} style={[styles.bar, { height: 6 + 22 * share * heard.level, backgroundColor: th.blue }]} />
            ))}
          </View>
          <Text accessibilityLiveRegion="polite" style={[styles.strong, { color: th.text }]}>
            {phase === 'starting' ? 'Samo malo…' : 'Slušam…'}
          </Text>
          <Text style={[styles.time, { color: th.textMuted }]}>
            0:{String(Math.floor(heard.seconds)).padStart(2, '0')}
          </Text>
        </View>
        <RoundButton
          icon="check-bold"
          label="Gotovo"
          color={phase === 'listening' ? th.primary : th.locked}
          ink={th.onAccent}
          disabled={phase !== 'listening'}
          onPress={finish}
        />
      </View>
    );

  if (phase === 'thinking')
    return (
      <Text accessibilityLiveRegion="polite" style={[styles.strong, styles.wait, { color: th.textMuted }]}>
        Pretvaram govor u tekst…
      </Text>
    );

  const { title, text, action, onPress } = {
    noModel: {
      title: 'Pričaj umjesto tipkanja',
      text: `Za to treba jednom preuzeti ${MODEL_MB} MB, najbolje na Wi-Fiju. Tvoj glas ostaje na mobitelu.`,
      action: 'Preuzmi',
      onPress: getModel,
    },
    downloading: {
      title: `Preuzimam… ${Math.floor(progress * 100)} %`,
      text: 'Ostani na ovom zaslonu dok ne završi.',
      action: null,
      onPress: undefined,
    },
    noPermission: {
      title: 'Mikrofon nije dopušten',
      text: 'Uključi ga u postavkama mobitela pa pokušaj ponovno.',
      action: 'Otvori postavke',
      onPress: () => Linking.openSettings(),
    },
    failed: { title: problem, text: 'Pokušaj ponovno ili napiši poruku.', action: 'Ponovi', onPress: listen },
  }[phase];
  return (
    <View style={[styles.card, { backgroundColor: th.background, borderColor: th.border }]}>
      <Text accessibilityLiveRegion="polite" style={[styles.title, { color: th.text }]}>
        {title}
      </Text>
      {phase === 'downloading' && (
        <View style={[styles.track, { backgroundColor: th.border }]}>
          <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: th.blue }]} />
        </View>
      )}
      <Text style={[styles.text, { color: th.textMuted }]}>{text}</Text>
      <View style={styles.buttons}>
        <Button tone="neutral" label={action ? 'Ne sada' : 'Odustani'} onPress={onClose} style={{ flex: 1 }} />
        {action && <Button tone="blue" label={action} onPress={onPress} style={{ flex: 1.4 }} />}
      </View>
    </View>
  );
}

function RoundButton({
  icon,
  label,
  color,
  ink,
  disabled,
  onPress,
}: {
  icon: 'close' | 'check-bold';
  label: string;
  color: string;
  ink: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.round, { backgroundColor: color }]}>
      <MaterialCommunityIcons name={icon} size={26} color={ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  round: { width: MIN_TAP, height: MIN_TAP, borderRadius: MIN_TAP / 2, alignItems: 'center', justifyContent: 'center' },
  meter: {
    flex: 1,
    height: MIN_TAP,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderRadius: MIN_TAP / 2,
    paddingHorizontal: 16,
  },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 28 },
  bar: { width: 4, borderRadius: 2 },
  strong: { flex: 1, fontFamily: font.black, fontSize: 17 },
  time: { fontFamily: font.bold, fontSize: 15, fontVariant: ['tabular-nums'] },
  wait: { flex: 0, textAlign: 'center', lineHeight: MIN_TAP },
  card: { marginHorizontal: 16, borderWidth: 2, borderRadius: 20, padding: 16, gap: 10 },
  title: { fontFamily: font.black, fontSize: 19 },
  text: { fontFamily: font.regular, fontSize: 16, lineHeight: 22 },
  track: { height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6 },
  buttons: { flexDirection: 'row', gap: 10 },
});
