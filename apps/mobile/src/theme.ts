import { useColorScheme } from 'react-native';

// Lektie's look: warm paper, bright crayon accents, chunky 3D buttons.
// Every accent has a darker "edge" (the 3D bottom) and a pale "tint" (backgrounds).
// Violet is the action color; green and red only mean right and wrong.
const light = {
  primary: '#6A4CF5',
  primaryEdge: '#4F33D1',
  primaryTint: '#EEEAFF',
  success: '#1F9D57',
  successEdge: '#177A43',
  successTint: '#DDF5E7',
  danger: '#E5484D',
  dangerEdge: '#B8343A',
  dangerTint: '#FFE4E4',
  gold: '#FFC23D',
  goldEdge: '#DB9A00',
  onAccent: '#FFFFFF',
  background: '#FFFBF4',
  surface: '#F6EFE3',
  border: '#E8DDCB',
  text: '#352F2A',
  textMuted: '#766B5D',
  locked: '#ECE4D6',
  lockedEdge: '#D5C9B5',
};

const dark: typeof light = {
  ...light,
  primary: '#8C76FF',
  primaryEdge: '#6650E0',
  primaryTint: '#2B2448',
  successTint: '#173A27',
  dangerTint: '#47202A',
  background: '#16131D',
  surface: '#221E2B',
  border: '#373145',
  text: '#F4F0F8',
  textMuted: '#A59EB3',
  locked: '#2E2939',
  lockedEdge: '#221E2B',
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
