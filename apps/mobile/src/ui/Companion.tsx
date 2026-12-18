import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { stored } from '@/stored';

/** [cloth, its darker shade, Croatian name of the colour] */
export const DYES = {
  blue: ['#3B9BE0', '#2874B0', 'plava'],
  red: ['#C9564F', '#A8443F', 'crvena'],
  green: ['#4DA84C', '#35803A', 'zelena'],
  yellow: ['#F2B632', '#C98E14', 'žuta'],
  violet: ['#9A6AD9', '#7448B0', 'ljubičasta'],
  pink: ['#EF7FAE', '#C9568A', 'ružičasta'],
} as const;
export type Dye = keyof typeof DYES;

export const HATS = {
  cap: 'Kapa',
  straw: 'Slamnati',
  feather: 'S perom',
  beanie: 'Zimska',
  crown: 'Kruna',
  none: 'Bez kape',
} as const;
export type Hat = keyof typeof HATS;

export type Outfit = { hat: Hat; shirt: Dye; bundle: Dye };

const savedOutfit = stored<Outfit>(
  'lektie.outfit',
  { hat: 'cap', shirt: 'blue', bundle: 'red' },
  (o) => o.hat in HATS && o.shirt in DYES && o.bundle in DYES,
);
export const useOutfit = savedOutfit.use;
export const setOutfit = savedOutfit.set;

const HAT_DRAWING: Record<Hat, React.ReactNode> = {
  cap: (
    <>
      <Path d="M15 15 Q28 0 41 15 Z" fill="#2F7D3A" />
      <Rect x={13} y={13} width={30} height={4} rx={2} fill="#246330" />
    </>
  ),
  straw: (
    <>
      <Ellipse cx={28} cy={15} rx={20} ry={4.2} fill="#D9A23C" />
      <Ellipse cx={28} cy={14} rx={20} ry={3.8} fill="#F3CB6B" />
      <Path d="M18.5 13 Q18 2.5 28 2.5 Q38 2.5 37.5 13 Q28 16.5 18.5 13 Z" fill="#F3CB6B" />
      <Path d="M18.5 13 V9.5 Q28 13 37.5 9.5 V13 Q28 16.5 18.5 13 Z" fill="#C9564F" />
    </>
  ),
  feather: (
    <>
      <Path d="M36 12 C37 5 42 1 47 1 C47 6 43 11 37 13 Z" fill="#E5574C" />
      <Path d="M37 12 Q41 6 46 2" stroke="#B53E36" strokeWidth={1.2} fill="none" strokeLinecap="round" />
      <Path d="M16 14 Q18 3 27 4 Q32 3.5 36 7 Q39 10 40 14 Z" fill="#7C5A3A" />
      <Path d="M11 16 Q28 8 45 13 Q46 17 40 17.5 Q28 14 15 18.5 Q11 19 11 16 Z" fill="#5E4229" />
    </>
  ),
  beanie: (
    <>
      <Path d="M15.5 15 Q15 4.5 28 4.5 Q41 4.5 40.5 15 Z" fill="#3B7FC4" />
      <Path d="M22 6 L21 13 M28 5 V13 M34 6 L35 13" stroke="#2D659E" strokeWidth={1.6} strokeLinecap="round" />
      <Rect x={13.5} y={11.5} width={29} height={6} rx={3} fill="#FFF4DC" />
      <Circle cx={28} cy={4.2} r={3.8} fill="#FFF4DC" />
    </>
  ),
  crown: (
    <>
      <Path d="M17 16 L14.5 5 L22 10 L28 2.5 L34 10 L41.5 5 L39 16 Q28 18.5 17 16 Z" fill="#FFC83D" />
      <Path d="M17 16 L16.4 13 Q28 16 39.6 13 L39 16 Q28 18.5 17 16 Z" fill="#E0A100" />
      <Circle cx={28} cy={11} r={2} fill="#E5484D" />
      <Circle cx={21} cy={12} r={1.5} fill="#3B9BE0" />
      <Circle cx={35} cy={12} r={1.5} fill="#3B9BE0" />
    </>
  ),
  none: (
    <Path d="M15.6 20 Q13 8 25 7 Q27 4 31 4.5 Q30 6 30.5 7 Q43 8 40.4 20 Q38 14 33 13 Q24 15 21 13 Q17 15 15.6 20 Z" fill="#7A4A22" />
  ),
};

/** The AI companion who walks through the book with the reader (not Hlapić, the book's hero), in the reader's outfit. 56x72 at size 56; `head` shows only his head, square. */
export function Companion({ size = 56, outfit, head }: { size?: number; outfit?: Outfit; head?: boolean }) {
  const own = useOutfit();
  const { hat, shirt, bundle } = outfit ?? own;
  const [cloth] = DYES[shirt];
  const [sack, knot] = DYES[bundle];
  return (
    <Svg
      width={size}
      height={head ? size : (size * 72) / 56}
      viewBox={head ? '9 -1 38 38' : '0 0 56 72'}
      pointerEvents="none"
      accessible={false}>
      <Ellipse cx={28} cy={68} rx={16} ry={4} fill="rgba(0,0,0,0.15)" />
      {/* bundle on a stick over his shoulder */}
      {!head && (
        <G>
          <Path d="M18 34 L46 14" stroke="#8A5A2B" strokeWidth={3} strokeLinecap="round" />
          <Path d="M46 13 L41 7 M46 13 L51 8" stroke={knot} strokeWidth={3.5} strokeLinecap="round" />
          <Path d="M46 12 C52 14 55 19 53 24 C51 28 41 28 39 24 C37 19 40 14 46 12 Z" fill={sack} />
          <Path d="M42 15 Q46 18 50 15" stroke={knot} strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      )}
      {/* legs and shoes */}
      <Rect x={20} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Rect x={30} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Ellipse cx={22} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      <Ellipse cx={34} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      {/* apron over the shirt */}
      <Rect x={16} y={30} width={24} height={24} rx={9} fill={cloth} />
      <Rect x={20} y={36} width={16} height={18} rx={5} fill="#B07A45" />
      {/* arm holding the stick */}
      <Rect x={13} y={31} width={7} height={14} rx={3.5} fill={cloth} transform="rotate(-25 16 38)" />
      {/* head, hair, hat */}
      <Circle cx={28} cy={20} r={12} fill="#FFD2A8" />
      <Path d="M16 18 Q28 4 40 18 Q34 12 28 13 Q21 12 16 18 Z" fill="#7A4A22" />
      {HAT_DRAWING[hat]}
      <Circle cx={24} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={32} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={21} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Circle cx={35} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Path d="M24.5 26 Q28 29 31.5 26" stroke="#3A2A1E" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
