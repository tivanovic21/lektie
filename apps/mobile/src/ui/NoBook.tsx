import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { font, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Companion } from '@/ui/Companion';

/** Review and chat before a book is picked. Only parents get here: students pick a book first. */
export function NoBook() {
  const th = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.root, { backgroundColor: th.background }]}>
      <Companion size={96} />
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        Prvo odaberi knjigu
      </Text>
      <Text style={[styles.text, { color: th.textMuted }]}>Čitaj i ti, pa ćete imati o čemu razgovarati.</Text>
      <Button label="Odaberi knjigu" style={{ alignSelf: 'stretch' }} onPress={() => router.navigate('/reading')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 32,
    paddingBottom: TAB_BAR_SPACE + 20,
  },
  title: { fontFamily: font.black, fontSize: 26, textAlign: 'center' },
  text: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, textAlign: 'center' },
});
