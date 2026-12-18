import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, MIN_TAP, useTheme } from '@/theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Title bar with a close button, for screens opened on top of the tabs or the parent home. */
export function ScreenBar({
  title,
  onClose,
  closeIcon = 'close',
  closeText,
}: {
  title: string;
  onClose: () => void;
  closeIcon?: IconName;
  closeText?: string;
}) {
  const th = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: top + 4, borderColor: th.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={closeText ? `${closeText} i zatvori` : 'Zatvori'}
        onPress={onClose}
        style={styles.close}>
        <MaterialCommunityIcons name={closeIcon} size={28} color={th.textMuted} />
        {closeText && <Text style={[styles.closeText, { color: th.textMuted }]}>{closeText}</Text>}
      </Pressable>
      <Text accessibilityRole="header" style={[styles.barTitle, { color: th.text }]}>
        {title}
      </Text>
    </View>
  );
}

export function Intro({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  const th = useTheme();
  return (
    <View style={styles.intro}>
      <View style={[styles.badge, { backgroundColor: th.blueTint }]}>
        <MaterialCommunityIcons name={icon} size={40} color={th.blue} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: th.textMuted }]}>{text}</Text>
    </View>
  );
}

export function ErrorText({ error }: { error?: string }) {
  const th = useTheme();
  if (!error) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={[styles.error, { color: th.danger }]}>
      {error}
    </Text>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'center', borderBottomWidth: 2, paddingBottom: 4 },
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
  closeText: { fontFamily: font.black, fontSize: 15 },
  barTitle: { fontFamily: font.black, fontSize: 19, lineHeight: MIN_TAP },
  intro: { alignItems: 'center', gap: 6, paddingTop: 12 },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: { fontFamily: font.black, fontSize: 26, textAlign: 'center' },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, textAlign: 'center' },
  error: { fontFamily: font.bold, fontSize: 15, textAlign: 'center' },
});
