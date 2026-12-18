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

/** The first choice is the default. */
export const WHO = { boy: 'Dječak', girl: 'Djevojčica' } as const;
export type Who = keyof typeof WHO;

export const HATS = {
  cap: 'Kapa',
  straw: 'Slamnati',
  feather: 'S perom',
  beanie: 'Zimska',
  crown: 'Kruna',
  none: 'Bez kape',
} as const;
export type Hat = keyof typeof HATS;

export const TOPS = { plain: 'Obična', apron: 'S pregačom' } as const;
export type Top = keyof typeof TOPS;

export const BAGS = { backpack: 'Ruksak', bundle: 'Zavežljaj' } as const;
export type Bag = keyof typeof BAGS;

export type Outfit = { who: Who; hat: Hat; top: Top; shirt: Dye; bag: Bag; bagColor: Dye };

const savedOutfit = stored<Outfit>(
  'lektie.outfit',
  { who: 'boy', hat: 'cap', top: 'plain', shirt: 'blue', bag: 'backpack', bagColor: 'yellow' },
  (o) => o.who in WHO && o.hat in HATS && o.top in TOPS && o.shirt in DYES && o.bag in BAGS && o.bagColor in DYES,
);
export const useOutfit = savedOutfit.use;
export const setOutfit = savedOutfit.set;

const NAMES = {
  boy: { name: 'Suputnik', them: 'suputnika', toThem: 'suputniku', withThem: 'suputnikom' },
  girl: { name: 'Suputnica', them: 'suputnicu', toThem: 'suputnici', withThem: 'suputnicom' },
};
/** What to call the reader's companion, in the Croatian cases the screens need. */
export const useCompanionName = () => NAMES[useOutfit().who];

const HAIR = { boy: '#7A4A22', girl: '#A5532A' };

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
  // the boy's hair; the girl's is in Companion
  none: (
    <Path d="M15.6 20 Q13 8 25 7 Q27 4 31 4.5 Q30 6 30.5 7 Q43 8 40.4 20 Q38 14 33 13 Q24 15 21 13 Q17 15 15.6 20 Z" fill={HAIR.boy} />
  ),
};

/** The AI companion who walks through the book with the reader (not Hlapić, the book's hero), in the reader's outfit. 56x72 at size 56; `head` shows only the head, square. */
export function Companion({ size = 56, outfit, head }: { size?: number; outfit?: Outfit; head?: boolean }) {
  const own = useOutfit();
  const { who, hat, top, shirt, bag, bagColor } = outfit ?? own;
  const [cloth, seam] = DYES[shirt];
  const [sack, strap] = DYES[bagColor];
  const bundle = bag === 'bundle';
  const girl = who === 'girl';
  const hair = HAIR[who];
  return (
    <Svg
      width={size}
      height={head ? size : (size * 72) / 56}
      viewBox={head ? '9 -1 38 38' : '0 0 56 72'}
      pointerEvents="none"
      accessible={false}>
      <Ellipse cx={28} cy={68} rx={16} ry={4} fill="rgba(0,0,0,0.15)" />
      {/* bundle on a stick over the shoulder */}
      {bundle && !head && (
        <G>
          <Path d="M18 34 L46 14" stroke="#8A5A2B" strokeWidth={3} strokeLinecap="round" />
          <Path d="M46 13 L41 7 M46 13 L51 8" stroke={strap} strokeWidth={3.5} strokeLinecap="round" />
          <Path d="M46 12 C52 14 55 19 53 24 C51 28 41 28 39 24 C37 19 40 14 46 12 Z" fill={sack} />
          <Path d="M42 15 Q46 18 50 15" stroke={strap} strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      )}
      {/* backpack with a rolled blanket on top */}
      {!bundle && (
        <G>
          <Rect x={7.5} y={32} width={41} height={21} rx={9} fill={strap} />
          <Rect x={7.5} y={31} width={41} height={19} rx={9} fill={sack} />
          <Rect x={9} y={26} width={38} height={8} rx={4} fill={strap} />
          <Circle cx={12.8} cy={30} r={2} fill={sack} />
          <Circle cx={43.2} cy={30} r={2} fill={sack} />
        </G>
      )}
      {/* legs and shoes */}
      <Rect x={20} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Rect x={30} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Ellipse cx={22} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      <Ellipse cx={34} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      <Rect x={16} y={30} width={24} height={24} rx={9} fill={cloth} />
      {top === 'apron' ? (
        <Rect x={20} y={36} width={16} height={18} rx={5} fill="#B07A45" />
      ) : (
        <Path d="M24 43 H32 V47 Q32 49.5 28 49.5 Q24 49.5 24 47 Z" fill={seam} />
      )}
      {bundle ? (
        // the arm holding the stick
        <Rect x={13} y={31} width={7} height={14} rx={3.5} fill={cloth} transform="rotate(-25 16 38)" />
      ) : (
        <G>
          <Path d="M21.5 32 V42 M34.5 32 V42" stroke={strap} strokeWidth={3.4} strokeLinecap="round" />
          <Circle cx={13.2} cy={47.5} r={3.2} fill="#FFD2A8" />
          <Circle cx={42.8} cy={47.5} r={3.2} fill="#FFD2A8" />
          <Rect x={12.5} y={32} width={7} height={15} rx={3.5} fill={cloth} transform="rotate(10 16 34)" />
          <Rect x={36.5} y={32} width={7} height={15} rx={3.5} fill={cloth} transform="rotate(-10 40 34)" />
        </G>
      )}
      {/* hair behind the head and two braids over the shoulders */}
      {girl && (
        <G>
          <Path d="M14.6 25 Q13.4 16 16.5 12 H39.5 Q42.6 16 41.4 25 Z" fill={hair} />
          <Path d="M16 23 Q12.5 29 14.5 35 M40 23 Q43.5 29 41.5 35" stroke={hair} strokeWidth={5.5} strokeLinecap="round" fill="none" />
          <Path d="M14.5 37 L14 41.5 M41.5 37 L42 41.5" stroke={hair} strokeWidth={4.5} strokeLinecap="round" />
          <Path d="M12 37 H17 M39 37 H44" stroke="#E5574C" strokeWidth={2.6} strokeLinecap="round" />
        </G>
      )}
      {/* head, hair, hat */}
      <Circle cx={28} cy={20} r={12} fill="#FFD2A8" />
      <Path d="M16 18 Q28 4 40 18 Q34 12 28 13 Q21 12 16 18 Z" fill={hair} />
      {girl && hat === 'none' ? (
        <G>
          <Path d="M15.4 22 Q13 6 28 6 Q43 6 40.6 22 Q37.5 14.5 28 11.5 Q18.5 14.5 15.4 22 Z" fill={hair} />
          <Path d="M28 6.5 V11" stroke="#7F3C1B" strokeWidth={1.2} strokeLinecap="round" />
        </G>
      ) : (
        HAT_DRAWING[hat]
      )}
      <Circle cx={24} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={32} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={21} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Circle cx={35} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Path d="M24.5 26 Q28 29 31.5 26" stroke="#3A2A1E" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
