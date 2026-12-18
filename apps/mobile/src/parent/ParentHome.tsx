import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Children } from '@/parent/Children';
import { logout, useSession } from '@/session';
import { font, TAB_BAR_SPACE, useTheme } from '@/theme';
import { Button } from '@/ui/Button';
import { Tile } from '@/ui/Tile';

/** A parent's children, on the parent's own phone. */
export function ParentHome() {
  const th = useTheme();
  const { top } = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return (
    <ScrollView
      // margin, not padding: text must not scroll under the clock
      style={{ marginTop: top }}
      contentContainerStyle={[styles.content, { paddingBottom: TAB_BAR_SPACE + 16 }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        Bok, {session?.user.displayName}!
      </Text>
      <Children />
      <View style={{ gap: 12 }}>
        <Button label="Dodaj dijete" onPress={() => router.push('/add-child')} />
        <Tile label="Izgled" onPress={() => router.push('/look')}>
          <View style={styles.row}>
            <MaterialCommunityIcons name="palette" size={28} color={th.blue} />
            <Text style={[styles.rowText, { color: th.text }]}>Izgled</Text>
            <MaterialCommunityIcons name="chevron-right" size={28} color={th.textMuted} />
          </View>
        </Tile>
        <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  title: { fontFamily: font.black, fontSize: 30 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1, fontFamily: font.black, fontSize: 17 },
});
