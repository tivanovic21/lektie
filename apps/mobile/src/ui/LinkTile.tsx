import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { font, useTheme } from '@/theme';
import type { IconName } from '@/ui/PathNode';
import { Tile } from '@/ui/Tile';

/** A settings row that opens another screen. */
export function LinkTile({ icon, label, href }: { icon: IconName; label: string; href: Href }) {
  const th = useTheme();
  const router = useRouter();
  return (
    <Tile label={label} onPress={() => router.push(href)}>
      <View style={styles.row}>
        <MaterialCommunityIcons name={icon} size={28} color={th.blue} />
        <Text style={[styles.text, { color: th.text }]}>{label}</Text>
        <MaterialCommunityIcons name="chevron-right" size={28} color={th.textMuted} />
      </View>
    </Tile>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, fontFamily: font.black, fontSize: 17 },
});
