import { useColorScheme } from 'react-native';

// Lektie's look: bright, chunky controls on a cartoon countryside map. Every accent has a darker "edge"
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
