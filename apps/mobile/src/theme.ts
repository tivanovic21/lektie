import { useColorScheme } from 'react-native';

import { stored } from './stored';

/** The reader picks one on the "Izgled" screen. Adventure is the default; sunset is the one made for teens and adults. */
export type Look = 'fairytale' | 'adventure' | 'hiking' | 'sunset';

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
  blue: '#1888D8', // current step, links (violet in fairytale, teal in hiking, navy in sunset)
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

// Hiking: an autumn day in the mountains. Orange trees, snowy peaks, a turquoise river.
const hikingLight: Theme = {
  ...light,
  look: 'hiking',
  blue: '#0E8C94',
  blueEdge: '#0A666D',
  blueTint: '#D6F3F2',
  blueDeep: '#0B7780',
  chat: '#F0703A',
  map: {
    ...light.map,
    sky: '#9BE3F5',
    hillFar: '#2FB08F',
    hill: '#8ACB4C',
    grass: '#CFE063',
    grassAlt: '#BFD44E',
    grassDark: '#93AC33',
    road: '#FFEFC4',
    roadEdge: '#C98F45',
    water: '#25C4D0',
    waterEdge: '#1598A6',
    foam: '#C4F6F4',
    leafLight: '#FFC078',
    leaf: '#F78B36',
    leafDark: '#D2601C',
    pine: '#1FA385',
    pineDark: '#14776A',
    trunk: '#A9683A',
    trunkDark: '#754321',
    roof: '#EB4F38',
    roofDark: '#B73320',
    rock: '#A3B4F0',
    rockDark: '#7488D6',
  },
};

const hikingDark: Theme = {
  ...dark,
  look: 'hiking',
  blue: '#129AA2',
  blueEdge: '#0C6F76',
  blueTint: '#123C41',
  blueDeep: '#0B7780',
  chat: '#F0703A',
  map: {
    ...dark.map,
    sky: '#1D2A5E',
    cloud: '#A9B8EC',
    hillFar: '#17604F',
    hill: '#3A6A2C',
    grass: '#4F7030',
    grassAlt: '#466528',
    grassDark: '#324B1B',
    water: '#16808F',
    waterEdge: '#0F5E6B',
    foam: '#6CC9D0',
    leafLight: '#E89A55',
    leaf: '#CB6A2A',
    leafDark: '#934517',
    pine: '#1B7F69',
    pineDark: '#125A4E',
    roof: '#D0492F',
    roofDark: '#95301E',
    rock: '#5566AE',
    rockDark: '#3D4C8C',
  },
};

// Sunset: islands and cypresses at dusk, flatter controls in navy. The ground runs from `grass` at the top of the map
// to `grassDark` at the bottom; `hay` is the sun and the lit windows, `cloud` the glow around the sun.
const sunsetLight: Theme = {
  ...light,
  look: 'sunset',
  depth: 2,
  caps: false,
  primary: '#1F8A5C',
  primaryEdge: '#166744',
  primaryTint: '#DAF0E5',
  blue: '#3A4BA8',
  blueEdge: '#26347F',
  blueTint: '#E5E8F8',
  blueDeep: '#33439A',
  chat: '#D9607A',
  map: {
    ...light.map,
    sky: '#FFB978',
    cloud: '#FFE2B0',
    hillFar: '#C9647A',
    hill: '#A9527A',
    grass: '#EE8F72',
    grassAlt: '#EE8F72',
    grassDark: '#80599C',
    road: '#FFE9C8',
    roadEdge: '#C9774F',
    water: '#5F7CC6',
    waterEdge: '#4A63AB',
    foam: '#FFE0B0',
    leafLight: '#96527F',
    leaf: '#66386D',
    leafDark: '#4B2856',
    trunk: '#54304F',
    trunkDark: '#3E223C',
    wall: '#FFE0B8',
    wallDark: '#DDA08E',
    roof: '#B8433F',
    roofDark: '#8C2F33',
    hay: '#FFF3C4',
    hayDark: '#F0C069',
  },
};

const sunsetDark: Theme = {
  ...dark,
  look: 'sunset',
  depth: 2,
  caps: false,
  primary: '#1F8A5C',
  primaryEdge: '#166744',
  primaryTint: '#17382B',
  blue: '#6478E6',
  blueEdge: '#4555B5',
  blueTint: '#242D5E',
  blueDeep: '#4555B5',
  chat: '#D9607A',
  map: {
    ...dark.map,
    sky: '#1B2052',
    cloud: '#4E55A0',
    hillFar: '#343A80',
    hill: '#2B3070',
    grass: '#3C4390',
    grassAlt: '#3C4390',
    grassDark: '#20244F',
    road: '#D9C49A',
    roadEdge: '#86683A',
    water: '#2A4C93',
    waterEdge: '#203C78',
    foam: '#F5DC9A',
    leafLight: '#3E6A86',
    leaf: '#1C3552',
    leafDark: '#0F1434',
    trunk: '#141838',
    trunkDark: '#0E1129',
    wall: '#9CA3D6',
    wallDark: '#6C73AE',
    roof: '#B05068',
    roofDark: '#7F384C',
    hay: '#FFE09A',
    hayDark: '#C99B4A',
  },
};

export const themes: Record<Look, { light: Theme; dark: Theme }> = {
  fairytale: { light: fairyLight, dark: fairyDark },
  adventure: { light, dark },
  hiking: { light: hikingLight, dark: hikingDark },
  sunset: { light: sunsetLight, dark: sunsetDark },
};

const savedLook = stored<Look>('lektie.look', 'adventure', (l) => l in themes);
export const setLook = savedLook.set;

export function useTheme(): Theme {
  const look = savedLook.use();
  return themes[look][useColorScheme() === 'dark' ? 'dark' : 'light'];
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
