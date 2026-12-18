import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScreenBar } from '@/parent/parts';
import { font, MIN_TAP, radius, useTheme } from '@/theme';
import { BAGS, Companion, DYES, HATS, setOutfit, TOPS, useCompanionName, useOutfit, WHO, type Dye, type Outfit } from '@/ui/Companion';

/** Dress the companion. Every tap shows at once and everywhere in the app. */
export default function OutfitScreen() {
  const th = useTheme();
  const router = useRouter();
  const outfit = useOutfit();
  const { them } = useCompanionName();
  const wear = (change: Partial<Outfit>) => {
    Haptics.selectionAsync().catch(() => {});
    setOutfit({ ...outfit, ...change });
  };
  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <ScreenBar title={`Uredi ${them}`} onClose={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      {/* stays in view while the choices scroll */}
      <View style={[styles.stage, { backgroundColor: th.map.sky }]}>
        <View style={[styles.hill, { backgroundColor: th.map.grass }]} />
        <Companion size={130} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Tko ide s tobom?">
          <Choices
            options={WHO}
            value={outfit.who}
            onPick={(who) => wear({ who })}
            preview={(who) => <Companion head size={60} outfit={{ ...outfit, who }} />}
          />
        </Section>
        <Section title="Kapa">
          <Choices
            options={HATS}
            value={outfit.hat}
            onPick={(hat) => wear({ hat })}
            preview={(hat) => <Companion head size={60} outfit={{ ...outfit, hat }} />}
          />
        </Section>
        <Section title="Košulja">
          <Choices
            options={TOPS}
            value={outfit.top}
            onPick={(top) => wear({ top })}
            preview={(top) => <Companion size={48} outfit={{ ...outfit, top }} />}
          />
          <Dyes of="Košulja" value={outfit.shirt} onPick={(shirt) => wear({ shirt })} />
        </Section>
        <Section title="Torba">
          <Choices
            options={BAGS}
            value={outfit.bag}
            onPick={(bag) => wear({ bag })}
            preview={(bag) => <Companion size={48} outfit={{ ...outfit, bag }} />}
          />
          <Dyes of="Torba" value={outfit.bagColor} onPick={(bagColor) => wear({ bagColor })} />
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const th = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: th.text }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Tiles with a small picture of the companion wearing each option. */
function Choices<T extends string>({
  options,
  value,
  onPick,
  preview,
}: {
  options: Record<T, string>;
  value: T;
  onPick: (option: T) => void;
  preview: (option: T) => ReactNode;
}) {
  const th = useTheme();
  return (
    <View style={styles.tiles} accessibilityRole="radiogroup">
      {(Object.keys(options) as T[]).map((option) => {
        const on = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={options[option]}
            accessibilityState={{ checked: on }}
            onPress={() => onPick(option)}
            style={[
              styles.tile,
              {
                borderColor: on ? th.blue : th.border,
                backgroundColor: on ? th.blueTint : th.background,
                borderBottomWidth: th.depth,
              },
            ]}>
            {preview(option)}
            <Text style={[styles.tileName, { color: th.text }]}>{options[option]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Dyes({ of, value, onPick }: { of: string; value: Dye; onPick: (dye: Dye) => void }) {
  const th = useTheme();
  return (
    <View style={styles.dyes} accessibilityRole="radiogroup">
      {(Object.keys(DYES) as Dye[]).map((dye) => {
        const on = value === dye;
        const [color, edge, name] = DYES[dye];
        return (
          <Pressable
            key={dye}
            accessibilityRole="radio"
            accessibilityLabel={`${of}: ${name} boja`}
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
  );
}

const styles = StyleSheet.create({
  stage: { height: 200, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 14, overflow: 'hidden' },
  hill: { position: 'absolute', left: '-20%', right: '-20%', top: 140, height: 300, borderRadius: 300 },
  content: { padding: 20, paddingBottom: 48, gap: 22 },
  section: { gap: 10 },
  heading: { fontFamily: font.black, fontSize: 21 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    flexBasis: '30%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 2,
    borderWidth: 2,
    borderRadius: radius,
    paddingVertical: 8,
  },
  tileName: { fontFamily: font.bold, fontSize: 15 },
  dyes: { flexDirection: 'row', justifyContent: 'space-between' },
  ring: { borderWidth: 3, borderRadius: 999, padding: 2 },
  dye: { width: MIN_TAP, height: MIN_TAP, borderRadius: MIN_TAP / 2, alignItems: 'center', justifyContent: 'center' },
});
