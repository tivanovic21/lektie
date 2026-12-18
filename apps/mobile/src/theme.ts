import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

/** The reader picks one on the "Izgled" screen: for young children, older children (default), teens and adults. */
export type Look = 'fairytale' | 'adventure' | 'hiking';

// The default look, adventure: bright, chunky controls on a cartoon countryside map. Every accent has a darker "edge"
// (the 3D bottom) and a pale "tint" (backgrounds). White text on accents is at least 3:1
// because button labels are large and black weight.
const light = {
  look: 'adventure' as Look,
  depth: 4, // height of the 3D bottom edge of buttons; map nodes have twice as much
  caps: true, // button labels in capitals
  primary: '#38A81A', // main buttons, right answers
  primaryEdge: '#2B8512',
  primaryTint: '#DDF6D0',
  blue: '#1888D8', // current step, links (violet in fairytale, petrol in hiking)
  blueEdge: '#106AAD',
  blueTint: '#DDF0FF',
  blueDeep: '#1474BE', // bubbles with body text: 4.5:1 with white
  danger: '#E5484D', // wrong answers
  dangerEdge: '#B8343A',
  dangerTint: '#FFE4E4',
  gold: '#FFC83D', // done chapters (dark text on it)
  goldEdge: '#E0A100',
  onGold: '#5A4300',
  streak: '#FF9F1A',
  chat: '#A970FF', // only the chat tab icon
  onAccent: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#F4F6F8',
  border: '#E3E8EE',
  text: '#38414A',
  textMuted: '#66717D',
  locked: '#E3E8EE',
  lockedEdge: '#C5CDD6',
  map: {
    sky: '#A8E0FB',
    cloud: '#FFFFFF',
    hillFar: '#7CCFAE',
    hill: '#84CC62',
    grass: '#A4DC6C',
    grassAlt: '#94D25B',
    grassDark: '#74B843',
    road: '#FFE7AE',
    roadEdge: '#DDA94F',
    water: '#4DBDF5',
    waterEdge: '#2C9BDA',
    foam: '#C9EDFF',
    leafLight: '#9BE070',
    leaf: '#56BC45',
    leafDark: '#37943A',
    pine: '#2FA66A',
    pineDark: '#1F8054',
    trunk: '#A66A38',
    trunkDark: '#7E4C24',
    wall: '#FFF4DC',
    wallDark: '#E8CC9C',
    roof: '#F4694C',
    roofDark: '#C94A33',
    hay: '#FFD24D',
    hayDark: '#E3A420',
    rock: '#C3CEDB',
    rockDark: '#93A3B5',
  },
};

// Dark mode is the same map at night.
const dark: typeof light = {
  ...light,
  primaryTint: '#1E3A17',
  blue: '#2590DF',
  blueEdge: '#1A73B8',
  blueTint: '#14324A',
  blueDeep: '#1A6BAD',
  dangerTint: '#47202A',
  background: '#131F24',
  surface: '#1C2A31',
  border: '#37464F',
  text: '#F1F7FB',
  textMuted: '#9AABB5',
  locked: '#37464F',
  lockedEdge: '#2A363D',
  map: {
    sky: '#17325C',
    cloud: '#3B5C8C',
    hillFar: '#1B5560',
    hill: '#1C5F4C',
    grass: '#1F6B4A',
    grassAlt: '#1B6044',
    grassDark: '#144B36',
    road: '#C9A866',
    roadEdge: '#86683A',
    water: '#2377B5',
    waterEdge: '#185A8E',
    foam: '#62A9DB',
    leafLight: '#58AE5C',
    leaf: '#36904A',
    leafDark: '#236B3A',
    pine: '#22805E',
    pineDark: '#165D46',
    trunk: '#7D5232',
    trunkDark: '#573720',
    wall: '#E0CFAF',
    wallDark: '#A8926C',
    roof: '#CF5A45',
    roofDark: '#973C2D',
    hay: '#E0B23C',
    hayDark: '#A87A1C',
    rock: '#7F8FA3',
    rockDark: '#596A7E',
  },
};

export type Theme = typeof light;

// Fairytale: pink trees, violet roofs, a smiling sun. Right, wrong and done keep their colours.
const fairyLight: Theme = {
  ...light,
  look: 'fairytale',
  blue: '#8F4BDB',
  blueEdge: '#6B2FB0',
  blueTint: '#F1E5FF',
  blueDeep: '#7D3CC6',
  chat: '#F0609E',
  map: {
    ...light.map,
    sky: '#BFE6FF',
    hillFar: '#D5BDF5',
    hill: '#86DDB0',
    grass: '#A9EDB4',
    grassAlt: '#98E3A7',
    grassDark: '#6CC585',
    road: '#FFF2CC',
    roadEdge: '#F2B765',
    water: '#6ACDFB',
    waterEdge: '#3FA9E0',
    foam: '#DDF4FF',
    leafLight: '#9CF0CF',
    leaf: '#43CBA0',
    leafDark: '#259B79',
    pine: '#FB9DC8',
    pineDark: '#DD6BA2',
    roof: '#A56BEA',
    roofDark: '#7D45C2',
    wall: '#FFF6E6',
    wallDark: '#F0CFD9',
  },
};

const fairyDark: Theme = {
  ...dark,
  look: 'fairytale',
  blue: '#9D5FE6',
  blueEdge: '#7340B5',
  blueTint: '#33224F',
  blueDeep: '#7D3CC6',
  chat: '#F0609E',
  map: {
    ...dark.map,
    sky: '#2A1F5C',
    cloud: '#57498F',
    hillFar: '#43327A',
    hill: '#23605E',
    grass: '#24695A',
    grassAlt: '#1F5D50',
    grassDark: '#164A3F',
    road: '#CDB27C',
    roadEdge: '#8A6A45',
    water: '#3A6FC0',
    waterEdge: '#2A5397',
    foam: '#86AEE8',
    leafLight: '#5DBF9E',
    leaf: '#32967A',
    leafDark: '#206C58',
    pine: '#C76A99',
    pineDark: '#8F456C',
    roof: '#8A58CC',
    roofDark: '#5F3A97',
    wall: '#E3D5CB',
    wallDark: '#A98D98',
  },
};

// Hiking: a quiet map and calmer, flatter controls to match. `grassDark` draws the height lines, `trunkDark` the trail.
const hikingLight: Theme = {
  ...light,
  look: 'hiking',
  depth: 2,
  caps: false,
  primary: '#34795A',
  primaryEdge: '#265C44',
  primaryTint: '#DDECE3',
  blue: '#2F7090',
  blueEdge: '#22556F',
  blueTint: '#E0ECF2',
  blueDeep: '#2A6481',
  danger: '#C4473F',
  dangerEdge: '#97332D',
  dangerTint: '#F8E3E0',
  gold: '#E2B955',
  goldEdge: '#B68E2E',
  onGold: '#443408',
  streak: '#D9832E',
  chat: '#7F72A8',
  surface: '#F4F5F2',
  border: '#E0E3DE',
  text: '#2C3439',
  textMuted: '#616B70',
  locked: '#E6E8E2',
  lockedEdge: '#C6CBC0',
  map: {
    ...light.map,
    sky: '#DDEDF3',
    hillFar: '#C3DAD3',
    hill: '#BCD5AE',
    grass: '#CBDFB4',
    grassDark: '#B3CD98',
    road: '#F6ECD2',
    roadEdge: '#D9C79E',
    water: '#B3D6E5',
    waterEdge: '#97C3D7',
    leaf: '#86B17E',
    leafDark: '#709E6C',
    trunk: '#93795D',
    trunkDark: '#846F47',
    wall: '#F8F1E4',
    roof: '#C47F63',
  },
};

const hikingDark: Theme = {
  ...dark,
  look: 'hiking',
  depth: 2,
  caps: false,
  primary: '#34795A',
  primaryEdge: '#265C44',
  primaryTint: '#1F3A2E',
  blue: '#3B83A6',
  blueEdge: '#2A627E',
  blueTint: '#1E3743',
  blueDeep: '#2A6481',
  danger: '#C4473F',
  dangerEdge: '#97332D',
  gold: '#E2B955',
  goldEdge: '#B68E2E',
  onGold: '#443408',
  streak: '#D9832E',
  chat: '#9A8DC4',
  map: {
    ...dark.map,
    sky: '#16232E',
    hillFar: '#1C3038',
    hill: '#21382F',
    grass: '#243A30',
    grassDark: '#2F4A3D',
    road: '#7A7059',
    roadEdge: '#5D5543',
    water: '#2B4F63',
    waterEdge: '#234253',
    leaf: '#436B50',
    leafDark: '#375A44',
    trunk: '#5C4F40',
    trunkDark: '#8C8168',
    wall: '#A89F8D',
    roof: '#8F5F4C',
  },
};

export const themes: Record<Look, { light: Theme; dark: Theme }> = {
  fairytale: { light: fairyLight, dark: fairyDark },
  adventure: { light, dark },
  hiking: { light: hikingLight, dark: hikingDark },
};

// The picked look stays on this phone and is read before the first screen shows, so nothing flashes.
const LOOK_KEY = 'lektie.look';
const saved = SecureStore.getItem(LOOK_KEY);
let look: Look = saved && saved in themes ? (saved as Look) : 'adventure';
const listeners = new Set<() => void>();

export function setLook(next: Look) {
  look = next;
  SecureStore.setItem(LOOK_KEY, next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme(): Theme {
  const current = useSyncExternalStore(subscribe, () => look);
  return themes[current][useColorScheme() === 'dark' ? 'dark' : 'light'];
}

export const font = {
  regular: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

export const radius = 16;
export const MIN_TAP = 48;
/** Bottom padding for tab screens so content clears the floating tab bar. */
export const TAB_BAR_SPACE = 120;
