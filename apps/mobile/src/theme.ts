import { useColorScheme } from 'react-native';

// Lektie's look: bright, chunky controls on a quiet hiking map. Every accent has a darker "edge"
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
    sky: '#DDEDF3',
    hillFar: '#C3DAD3',
    hill: '#BCD5AE',
    grass: '#CBDFB4',
    contour: '#B7D09D',
    road: '#F6ECD2',
    roadEdge: '#D9C79E',
    trail: '#846F47',
    water: '#B3D6E5',
    waterEdge: '#97C3D7',
    tree: '#86B17E',
    treeDark: '#709E6C',
    trunk: '#93795D',
    wall: '#F8F1E4',
    roof: '#C47F63',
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
    sky: '#16232E',
    hillFar: '#1C3038',
    hill: '#21382F',
    grass: '#243A30',
    contour: '#2F4A3D',
    road: '#7A7059',
    roadEdge: '#5D5543',
    trail: '#8C8168',
    water: '#2B4F63',
    waterEdge: '#234253',
    tree: '#436B50',
    treeDark: '#375A44',
    trunk: '#5C4F40',
    wall: '#A89F8D',
    roof: '#8F5F4C',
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
