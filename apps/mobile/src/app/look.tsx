import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, useWindowDimensions, View } from 'react-native';

import { ScreenBar } from '@/parent/parts';
import { font, radius, setLook, themes, useTheme, type Look } from '@/theme';
import { MapScenery } from '@/ui/MapScenery';

const LOOKS: [Look, string, string][] = [
  ['fairytale', 'Bajka', 'Duga, cvijeće i nasmijano sunce.'],
  ['adventure', 'Pustolovina', 'Živahan put preko brda i rijeke.'],
  ['hiking', 'Izlet', 'Planine, šator i jesenske boje.'],
  ['sunset', 'Suton', 'Zalazak sunca nad morem i otocima.'],
];
const PREVIEW = 154;

/** Pick how the whole app looks. A tap applies it at once. */
export default function LookScreen() {
  const th = useTheme();
  const router = useRouter();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const w = useWindowDimensions().width - 40 - 4; // screen padding and card border
  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScreenBar title="Izgled" onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScrollView contentContainerStyle={styles.content} accessibilityRole="radiogroup">
        {LOOKS.map(([look, name, text]) => {
          const on = th.look === look;
          const t = themes[look][scheme];
          const node = { x: w * 0.5, y: 126 };
          return (
            <Pressable
              key={look}
              accessibilityRole="radio"
              accessibilityLabel={`${name}. ${text}`}
              accessibilityState={{ checked: on }}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setLook(look);
              }}
              style={[styles.card, { borderColor: on ? th.blue : th.border, backgroundColor: on ? th.blueTint : th.background }]}>
              <View style={styles.preview}>
                <MapScenery
                  width={w}
                  height={PREVIEW}
                  skyHeight={114}
                  // the river and the finish lie below the preview
                  road={[{ x: w / 2, y: 106 }, node, { x: w * 0.6, y: 300 }, { x: w * 0.6, y: 900 }, { x: w / 2, y: 1500 }]}
                  walked={1}
                  riverAfter={2}
                  theme={t}
                />
                <View
                  style={[
                    styles.node,
                    { left: node.x - 26, top: node.y - 26, backgroundColor: t.blue, borderColor: t.blueEdge, borderBottomWidth: t.depth * 1.5 },
                  ]}>
                  <MaterialCommunityIcons name="book-open-variant" size={24} color={t.onAccent} />
                </View>
              </View>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: th.text }]}>{name}</Text>
                  <Text style={[styles.text, { color: on ? th.text : th.textMuted }]}>{text}</Text>
                </View>
                <MaterialCommunityIcons
                  name={on ? 'check-circle' : 'circle-outline'}
                  size={30}
                  color={on ? th.blue : th.textMuted}
                />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 48, gap: 16 },
  card: { borderWidth: 2, borderRadius: radius, overflow: 'hidden' },
  preview: { height: PREVIEW, overflow: 'hidden' },
  node: { position: 'absolute', width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  name: { fontFamily: font.black, fontSize: 19 },
  text: { fontFamily: font.regular, fontSize: 16, lineHeight: 22 },
});
