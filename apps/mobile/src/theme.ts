import { useColorScheme } from 'react-native';

// Lektie's look: bright and chunky like Duolingo. Every accent has a darker "edge"
// (the 3D bottom) and a pale "tint" (backgrounds). White text on accents is at least 3:1
// because button labels are large and black weight.
const light = {
  primary: '#38A81A', // main buttons, right answers
  primaryEdge: '#2B8512',
  primaryTint: '#DDF6D0',
  blue: '#1888D8', // current step, links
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
  onAccent: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#F4F6F8',
  border: '#E3E8EE',
  text: '#38414A',
  textMuted: '#66717D',
  locked: '#E3E8EE',
  lockedEdge: '#C5CDD6',
  map: {
    sky: '#BDE8FF',
    cloud: '#FFFFFF',
    sun: '#FFD84D',
    hill: '#B4E86F',
    grass: '#9BE15D',
    grassDark: '#86D145',
    road: '#F7D58B',
    roadEdge: '#E3B866',
    roadLine: '#FFF1C9',
    water: '#5CC8FF',
    waterEdge: '#3AA8E8',
    tree: '#4FB33A',
    treeDark: '#3E9B2D',
    trunk: '#9A6A3A',
    wall: '#FFF4E0',
    roof: '#F2704B',
    flower: '#FF7BAC',
    flower2: '#FFFFFF',
  },
};

// Dark mode is the same map at night.
const dark: typeof light = {
  ...light,
  primary: '#4CBF2A',
  primaryEdge: '#348F18',
  primaryTint: '#1E3A17',
  blue: '#2E9BEA',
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
    sky: '#1B2B4A',
    cloud: '#2C3E62',
    sun: '#F4E7B0',
    hill: '#24452A',
    grass: '#2C5530',
    grassDark: '#254A29',
    road: '#8A7651',
    roadEdge: '#6E5D3E',
    roadLine: '#A8936A',
    water: '#21577E',
    waterEdge: '#1A4566',
    tree: '#1F6B2E',
    treeDark: '#195A26',
    trunk: '#5E4127',
    wall: '#C9BFA8',
    roof: '#A8503A',
    flower: '#B8577C',
    flower2: '#C7CED6',
  },
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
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
