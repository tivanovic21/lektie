import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScreenBar } from '@/parent/parts';
import { font, MIN_TAP, radius, useTheme } from '@/theme';
import { Companion, DYES, HATS, setOutfit, useOutfit, type Dye, type Hat, type Outfit } from '@/ui/Companion';

/** Dress the companion. Every tap shows at once and everywhere in the app. */
export default function OutfitScreen() {
  const th = useTheme();
  const router = useRouter();
  const outfit = useOutfit();
  const wear = (change: Partial<Outfit>) => {
    Haptics.selectionAsync().catch(() => {});
    setOutfit({ ...outfit, ...change });
  };
  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScreenBar title="Uredi suputnika" onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      {/* he stays in view while the choices scroll */}
      <View style={[styles.stage, { backgroundColor: th.map.sky }]}>
        <View style={[styles.hill, { backgroundColor: th.map.grass }]} />
        <Companion size={130} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section} accessibilityRole="radiogroup">
          <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
            Kapa
          </Text>
          <View style={styles.hats}>
            {(Object.keys(HATS) as Hat[]).map((hat) => {
              const on = outfit.hat === hat;
              return (
                <Pressable
                  key={hat}
                  accessibilityRole="radio"
                  accessibilityLabel={HATS[hat]}
                  accessibilityState={{ checked: on }}
                  onPress={() => wear({ hat })}
                  style={[
                    styles.hat,
                    {
                      borderColor: on ? th.blue : th.border,
                      backgroundColor: on ? th.blueTint : th.background,
                      borderBottomWidth: th.depth,
                    },
                  ]}>
                  <Companion head size={60} outfit={{ ...outfit, hat }} />
                  <Text style={[styles.hatName, { color: th.text }]}>{HATS[hat]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Dyes title="Košulja" value={outfit.shirt} onPick={(shirt) => wear({ shirt })} />
        <Dyes title="Zavežljaj" value={outfit.bundle} onPick={(bundle) => wear({ bundle })} />
      </ScrollView>
    </View>
  );
}

function Dyes({ title, value, onPick }: { title: string; value: Dye; onPick: (dye: Dye) => void }) {
  const th = useTheme();
  return (
    <View style={styles.section} accessibilityRole="radiogroup">
      <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
        {title}
      </Text>
      <View style={styles.dyes}>
        {(Object.keys(DYES) as Dye[]).map((dye) => {
          const on = value === dye;
          const [color, edge, name] = DYES[dye];
          return (
            <Pressable
              key={dye}
              accessibilityRole="radio"
              accessibilityLabel={`${title}: ${name} boja`}
              accessibilityState={{ checked: on }}
              onPress={() => onPick(dye)}
              style={[styles.ring, { borderColor: on ? th.text : 'transparent' }]}>
              <View style={[styles.dye, { backgroundColor: color, borderColor: edge, borderBottomWidth: th.depth }]}>
                {on && <MaterialCommunityIcons name="check-bold" size={22} color="#FFFFFF" />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { height: 200, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 14, overflow: 'hidden' },
  hill: { position: 'absolute', left: '-20%', right: '-20%', top: 140, height: 300, borderRadius: 300 },
  content: { padding: 20, paddingBottom: 48, gap: 22 },
  section: { gap: 10 },
  heading: { fontFamily: font.black, fontSize: 21 },
  hats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  hat: {
    flexBasis: '30%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 2,
    borderWidth: 2,
    borderRadius: radius,
    paddingVertical: 8,
  },
  hatName: { fontFamily: font.bold, fontSize: 15 },
  dyes: { flexDirection: 'row', justifyContent: 'space-between' },
  ring: { borderWidth: 3, borderRadius: 999, padding: 2 },
  dye: { width: MIN_TAP, height: MIN_TAP, borderRadius: MIN_TAP / 2, alignItems: 'center', justifyContent: 'center' },
});
