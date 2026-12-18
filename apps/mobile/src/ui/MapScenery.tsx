import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { themes, type Theme } from '@/theme';
import { HikingMap } from '@/ui/HikingMap';
import { crossing, curve, type MapProps } from '@/ui/road';

type Colors = Theme['map'];

// Landmarks stand on (0, 0) and grow upwards. Like the buttons, every shape has a darker bottom edge.

const Shadow = ({ rx, c }: { rx: number; c: Colors }) => <Ellipse cy={1} rx={rx} ry={rx * 0.26} fill={c.grassDark} />;

const Tree = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={24} c={c} />
    <Rect x={-5} y={-22} width={10} height={23} rx={4} fill={c.trunk} />
    {[c.leafDark, c.leaf].map((fill, i) => (
      <G key={i} fill={fill} y={i ? -5 : 0}>
        <Circle cx={-15} cy={-29} r={14} />
        <Circle cx={15} cy={-29} r={14} />
        <Circle cy={-42} r={19} />
        <Rect x={-15} y={-34} width={30} height={19} />
      </G>
    ))}
    <Ellipse cx={-7} cy={-54} rx={7} ry={4.5} fill={c.leafLight} transform="rotate(-28 -7 -54)" />
  </>
);

const Pine = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={20} c={c} />
    <Rect x={-4.5} y={-16} width={9} height={17} rx={3} fill={c.trunk} />
    {[
      [-18, 20, 24],
      [-34, 16, 21],
      [-49, 11, 18],
    ].map(([y, half, tall]) => (
      <G key={y} strokeWidth={7} strokeLinejoin="round">
        <Polygon points={`0,${y - tall + 4} ${-half},${y + 4} ${half},${y + 4}`} fill={c.pineDark} stroke={c.pineDark} />
        <Polygon points={`0,${y - tall} ${-half},${y} ${half},${y}`} fill={c.pine} stroke={c.pine} />
      </G>
    ))}
  </>
);

const House = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={36} c={c} />
    <Rect x={12} y={-64} width={10} height={24} rx={2} fill={c.roofDark} />
    <Rect x={-26} y={-34} width={52} height={35} rx={5} fill={c.wallDark} />
    <Rect x={-26} y={-34} width={52} height={31} rx={5} fill={c.wall} />
    <G strokeWidth={8} strokeLinejoin="round">
      <Polygon points="0,-58 -30,-31 30,-31" fill={c.roofDark} stroke={c.roofDark} />
      <Polygon points="0,-62 -30,-36 30,-36" fill={c.roof} stroke={c.roof} />
    </G>
    <Path d="M-16 1 V-13 A7 7 0 0 1 -2 -13 V1 Z" fill={c.trunk} />
    <Rect x={5} y={-22} width={14} height={13} rx={3} fill={c.hay} stroke={c.trunk} strokeWidth={2.5} />
  </>
);

const Windmill = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={30} c={c} />
    <Path d="M-15 -56 H15 L22 -3 Q22 1 18 1 H-18 Q-22 1 -22 -3 Z" fill={c.wallDark} />
    <Path d="M-15 -56 H15 L21 -7 Q21 -4 18 -4 H-18 Q-21 -4 -21 -7 Z" fill={c.wall} />
    <Path d="M-19 -54 Q-17 -78 0 -78 Q17 -78 19 -54 Q0 -48 -19 -54 Z" fill={c.roof} />
    <Path d="M-7 1 V-13 A7 7 0 0 1 7 -13 V1 Z" fill={c.trunk} />
    <G transform="translate(0 -56) rotate(22)">
      {[0, 90, 180, 270].map((turn) => (
        <G key={turn} transform={`rotate(${turn})`}>
          <Rect x={-1} y={-40} width={13} height={30} rx={3} fill={c.wall} stroke={c.trunk} strokeWidth={2} />
          <Rect x={-2} y={-42} width={4} height={42} rx={2} fill={c.trunk} />
        </G>
      ))}
      <Circle r={5.5} fill={c.trunk} />
    </G>
  </>
);

const Haystack = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={30} c={c} />
    <Path d="M-25 -4 C-25 -30 -14 -46 0 -46 C14 -46 25 -30 25 -4 Q25 2 18 2 H-18 Q-25 2 -25 -4 Z" fill={c.hayDark} />
    <Path d="M-25 -9 C-25 -32 -14 -46 0 -46 C14 -46 25 -32 25 -9 Q25 -4 18 -4 H-18 Q-25 -4 -25 -9 Z" fill={c.hay} />
    <Path
      d="M-11 -29 L-14 -19 M2 -36 L1 -25 M13 -25 L15 -15 M-3 -17 L-4 -10"
      stroke={c.hayDark}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </>
);

const Bush = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={22} c={c} />
    <Path d="M-20 1 A11 11 0 0 1 -14 -18 A14 14 0 0 1 12 -19 A11 11 0 0 1 20 1 Z" fill={c.leafDark} />
    <Path d="M-20 -4 A10 10 0 0 1 -14 -21 A14 14 0 0 1 12 -22 A10 10 0 0 1 20 -4 Z" fill={c.leaf} />
    <Circle cx={-9} cy={-13} r={2.6} fill={c.roof} />
    <Circle cx={3} cy={-20} r={2.6} fill={c.roof} />
    <Circle cx={10} cy={-10} r={2.6} fill={c.roof} />
  </>
);

const Rock = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={22} c={c} />
    <Path d="M-20 -3 Q-19 -21 -5 -25 Q13 -28 19 -8 Q22 2 13 2 H-14 Q-21 2 -20 -3 Z" fill={c.rockDark} />
    <Path d="M-20 -7 Q-19 -23 -5 -27 Q13 -30 19 -11 Q21 -4 13 -4 H-14 Q-20 -4 -20 -7 Z" fill={c.rock} />
    <Path d="M-11 -15 Q-9 -20 -3 -21" stroke={c.wall} strokeWidth={3.5} strokeLinecap="round" fill="none" />
  </>
);

const Mushroom = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={13} c={c} />
    <Rect x={-6} y={-17} width={12} height={19} rx={5} fill={c.wall} />
    <Path d="M-18 -14 A18 18 0 0 1 18 -14 Q0 -7 -18 -14 Z" fill={c.roof} />
    <Circle cx={-7} cy={-20} r={3.2} fill={c.wall} />
    <Circle cx={5} cy={-25} r={3.2} fill={c.wall} />
    <Circle cx={10} cy={-17} r={2.4} fill={c.wall} />
  </>
);

type Item = [draw: (p: { c: Colors }) => React.ReactNode, dx: number, dy: number, scale: number];

/** What stands beside each chapter, back to front. Indexed by chapter, so the map never changes. */
const SCENES: Item[][] = [
  [[House, 6, 12, 1.15], [Bush, -20, 24, 0.65]],
  [[Tree, 18, 0, 1], [Tree, -20, 24, 1.2]],
  [[Haystack, 16, 4, 0.85], [Haystack, -18, 24, 1.1]],
  [[Pine, 24, 0, 1], [Pine, -22, 8, 1.1], [Pine, 4, 30, 1.3]],
  [[Rock, 16, 14, 1.2], [Bush, -14, 26, 0.8]],
  [[Windmill, 0, 26, 1.15]],
  [[Pine, 22, 4, 1.2], [Tree, -14, 26, 1.1]],
  [[Mushroom, 14, 10, 0.9], [Mushroom, -12, 24, 1.3]],
  [[House, 26, -10, 0.8], [House, -2, 14, 0.95]],
  [[Tree, 10, 8, 1.2], [Bush, -20, 24, 0.9]],
];

const Cloud = ({ x, y, s, c }: { x: number; y: number; s: number; c: Colors }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`} fill={c.cloud}>
    <Circle cx={-18} cy={-9} r={11} />
    <Circle cx={2} cy={-15} r={17} />
    <Circle cx={21} cy={-8} r={10} />
    <Rect x={-29} y={-14} width={60} height={16} rx={8} />
  </G>
);

const Castle = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={38} c={c} />
    {[-24, 24, 0].map((x) => {
      const top = x ? -46 : -62;
      return (
        <G key={x}>
          <Rect x={x - 13} y={top} width={26} height={1 - top} rx={3} fill={c.wallDark} />
          <Rect x={x - 13} y={top} width={26} height={-3 - top} rx={3} fill={c.wall} />
          <G strokeWidth={6} strokeLinejoin="round">
            <Polygon points={`${x},${top - 23} ${x - 13},${top + 3} ${x + 13},${top + 3}`} fill={c.roofDark} stroke={c.roofDark} />
            <Polygon points={`${x},${top - 27} ${x - 13},${top - 1} ${x + 13},${top - 1}`} fill={c.roof} stroke={c.roof} />
          </G>
          <Circle cx={x} cy={top + 17} r={4} fill={c.hay} stroke={c.roofDark} strokeWidth={2} />
        </G>
      );
    })}
    <Path d="M-8 1 V-14 A8 8 0 0 1 8 -14 V1 Z" fill={c.roofDark} />
  </>
);

/** Takes the haystacks' place in the fairytale. */
const CASTLE: Item[] = [[Castle, 0, 24, 1.1]];

const Flower = ({ color, c }: { color: string; c: Colors }) => (
  <>
    <Path d="M0 0 V-12 M0 -3 Q7 -4 9 -9" stroke={c.leafDark} strokeWidth={3} strokeLinecap="round" fill="none" />
    {[0, 72, 144, 216, 288].map((turn) => (
      <Circle key={turn} cy={-6} r={4.6} fill={color} transform={`translate(0 -18) rotate(${turn})`} />
    ))}
    <Circle cy={-18} r={3.8} fill={c.hay} />
  </>
);

/** A rainbow and a smiling sun; at night a sleeping moon. */
const FairySky = ({ w, h, night, c }: { w: number; h: number; night: boolean; c: Colors }) => (
  <>
    <G fill="none" strokeWidth={8} transform={`translate(${w * 0.4} ${h - 44})`}>
      {[c.pine, c.hay, c.leaf, c.water, c.roof].map((color, i) => (
        <Path key={color} d={`M${i * 8 - 78} 0 A${78 - i * 8} ${78 - i * 8} 0 0 1 ${78 - i * 8} 0`} stroke={color} />
      ))}
    </G>
    <G transform={`translate(${w * 0.83} ${h - 98}) scale(0.85)`}>
      {!night &&
        Array.from({ length: 10 }, (_, i) => (
          <Rect key={i} x={-3} y={-35} width={6} height={10} rx={3} fill={c.hay} transform={`rotate(${i * 36})`} />
        ))}
      <Circle cy={2} r={21} fill={night ? c.wallDark : c.hayDark} />
      <Circle cy={-1} r={20} fill={night ? c.wall : c.hay} />
      <G stroke={c.trunkDark} strokeWidth={2.6} strokeLinecap="round" fill="none">
        <Path d={night ? 'M-10 -2 Q-7 1 -4 -2 M4 -2 Q7 1 10 -2' : 'M-7 -4 V-2 M7 -4 V-2'} />
        <Path d="M-5 5 Q0 10 5 5" />
      </G>
    </G>
  </>
);

/** The map behind the chapter nodes, drawn in the reader's look. */
export function MapScenery(props: MapProps) {
  return props.theme.look === 'hiking' ? <HikingMap {...props} /> : <CartoonMap {...props} />;
}

/**
 * A cartoon countryside of rolling hills, one river and plump landmarks. The way already walked is a solid
 * road, the rest is a line of stepping stones. Fairytale adds a smiling sun, a rainbow, flowers and a castle.
 */
function CartoonMap({ width: w, height, skyHeight: h, road, walked, riverAfter, theme }: MapProps) {
  const c = theme.map;
  const fairy = theme.look === 'fairytale';
  const behind = curve(road.slice(0, walked + 1));
  const ahead = curve(road.slice(walked));
  const nodes = road.slice(1, -1);
  const river = crossing(road, riverAfter, w);
  const end = road[road.length - 1];
  // rolling hills down the whole map, in two greens
  const hills = Array.from({ length: Math.ceil((height - h) / 170) }, (_, i) => h + 110 + i * 170);

  return (
    <Svg width={w} height={height} style={{ position: 'absolute' }} accessible={false}>
      <Rect width={w} height={height} fill={c.grass} />
      <Rect width={w} height={h} fill={c.sky} />
      <Cloud x={w * 0.2} y={h - 92} s={0.9} c={c} />
      {fairy ? (
        <FairySky w={w} h={h} night={theme === themes.fairytale.dark} c={c} />
      ) : (
        <Cloud x={w * 0.84} y={h - 84} s={0.7} c={c} />
      )}
      <Path
        d={`M0 ${h - 58} C${w * 0.14} ${h - 88} ${w * 0.3} ${h - 98} ${w * 0.46} ${h - 66} S${w * 0.78} ${h - 108} ${w} ${h - 70} V${h} H0 Z`}
        fill={c.hillFar}
      />
      <Path
        d={`M0 ${h - 30} Q${w * 0.25} ${h - 74} ${w * 0.5} ${h - 32} T${w} ${h - 44} V${h} H0 Z`}
        fill={c.hill}
      />
      <Path
        d={`M0 ${h + 2} Q${w * 0.3} ${h - 24} ${w * 0.6} ${h - 6} T${w} ${h - 14} V${h + 20} H0 Z`}
        fill={c.grass}
      />
      {hills.map((y, i) => {
        const [left, right] = i % 2 ? [-34, 30] : [30, -34];
        return (
          <Path
            key={y}
            d={`M0 ${y + left} C${w * 0.3} ${y + left * 1.6} ${w * 0.6} ${y + right * 1.6} ${w} ${y + right} V${height} H0 Z`}
            fill={i % 2 ? c.grass : c.grassAlt}
          />
        );
      })}

      {/* grass tufts or flowers, on the trail's side of the map */}
      {nodes.map((p, i) => (
        <G
          key={i}
          transform={`translate(${p.x > w / 2 ? w * 0.92 : w * [0.1, 0.16][i % 2]} ${p.y + [46, -30, 12][i % 3]})`}>
          {fairy ? (
            <>
              <Flower color={[c.pine, c.cloud, c.roof][i % 3]} c={c} />
              <G transform="translate(-17 12) scale(0.8)">
                <Flower color={[c.cloud, c.roof, c.pine][i % 3]} c={c} />
              </G>
            </>
          ) : (
            <Path
              d="M-9 -7 Q-6 -5 -4 1 M0 -12 V1 M9 -7 Q6 -5 4 1"
              stroke={c.grassDark}
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
          )}
        </G>
      ))}

      <Path d={river.path} stroke={c.waterEdge} strokeWidth={48} fill="none" />
      <Path d={river.path} stroke={c.water} strokeWidth={38} fill="none" />
      {/* ripples: [along the river 0..1, across] */}
      {[[0.1, 6], [0.24, -7], [0.36, 7], [0.76, -6], [0.88, 7]].map(([t, dy]) => (
        <Path
          key={t}
          transform={`translate(${w * t} ${river.y + dy - 12 * Math.sin(2 * Math.PI * t)})`}
          d="M-13 0 Q-6.5 -6 0 0 T13 0"
          stroke={c.foam}
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
        />
      ))}

      {/* stepping stones ahead, solid road behind */}
      {[c.roadEdge, c.road].map((color, i) => (
        <Path
          key={color}
          y={i ? 0 : 4}
          d={ahead}
          stroke={color}
          strokeWidth={14}
          strokeDasharray="0.1 23"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <Path d={behind} stroke={c.roadEdge} strokeWidth={38} fill="none" strokeLinecap="round" />
      <Path d={behind} stroke={c.road} strokeWidth={29} fill="none" strokeLinecap="round" />

      <G transform={`translate(${river.x} ${river.y}) rotate(${river.turn})`}>
        {[-30, -18, -6, 6, 18].map((y) => (
          <G key={y}>
            <Rect x={-20} y={y} width={40} height={12} rx={3} fill={c.trunkDark} />
            <Rect x={-20} y={y} width={40} height={9} rx={3} fill={c.trunk} />
          </G>
        ))}
        <Rect x={-25} y={-36} width={8} height={72} rx={4} fill={c.trunkDark} />
        <Rect x={17} y={-36} width={8} height={72} rx={4} fill={c.trunkDark} />
      </G>

      {nodes.map((p, i) => {
        const x = p.x > w / 2 ? w * 0.19 : w * 0.82;
        return (fairy && i === 2 ? CASTLE : SCENES[i % SCENES.length]).map(([Draw, dx, dy, scale], j) => (
          <G key={`${i}-${j}`} transform={`translate(${x + dx} ${p.y + dy}) scale(${scale})`}>
            <Draw c={c} />
          </G>
        ));
      })}

      {/* finish flag left of the final node (the trail arrives from the right) */}
      <G transform={`translate(${end.x - 112} ${end.y + 14})`}>
        <Shadow rx={15} c={c} />
        <Rect x={-4} y={-88} width={8} height={90} rx={4} fill={c.trunk} />
        <Path d="M4 -82 Q18 -92 30 -82 T54 -82 V-50 Q42 -42 30 -50 T4 -50 Z" fill={c.roofDark} />
        <Path d="M4 -84 Q18 -94 30 -84 T54 -84 V-56 Q42 -48 30 -56 T4 -56 Z" fill={c.roof} />
      </G>
    </Svg>
  );
}

/** Hlapić, the reading companion: on the map and as the chat avatar. 56x72 at size 56. */
export function Hlapic({ size = 56 }: { size?: number }) {
  return (
    <Svg width={size} height={(size * 72) / 56} viewBox="0 0 56 72" pointerEvents="none" accessible={false}>
      <Ellipse cx={28} cy={68} rx={16} ry={4} fill="rgba(0,0,0,0.15)" />
      {/* bundle on a stick over his shoulder */}
      <Path d="M18 34 L46 14" stroke="#8A5A2B" strokeWidth={3} strokeLinecap="round" />
      <Path d="M46 13 L41 7 M46 13 L51 8" stroke="#A8443F" strokeWidth={3.5} strokeLinecap="round" />
      <Path d="M46 12 C52 14 55 19 53 24 C51 28 41 28 39 24 C37 19 40 14 46 12 Z" fill="#C9564F" />
      <Path d="M42 15 Q46 18 50 15" stroke="#A8443F" strokeWidth={2} fill="none" strokeLinecap="round" />
      {/* legs and shoes */}
      <Rect x={20} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Rect x={30} y={50} width={6} height={14} rx={3} fill="#4B5A8C" />
      <Ellipse cx={22} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      <Ellipse cx={34} cy={65} rx={6} ry={3.5} fill="#5A3A1E" />
      {/* apron over the shirt: a shoemaker's apprentice */}
      <Rect x={16} y={30} width={24} height={24} rx={9} fill="#3B9BE0" />
      <Rect x={20} y={36} width={16} height={18} rx={5} fill="#B07A45" />
      {/* arm holding the stick */}
      <Rect x={13} y={31} width={7} height={14} rx={3.5} fill="#3B9BE0" transform="rotate(-25 16 38)" />
      {/* head, hair, cap */}
      <Circle cx={28} cy={20} r={12} fill="#FFD2A8" />
      <Path d="M16 18 Q28 4 40 18 Q34 12 28 13 Q21 12 16 18 Z" fill="#7A4A22" />
      <Path d="M15 15 Q28 0 41 15 Z" fill="#2F7D3A" />
      <Rect x={13} y={13} width={30} height={4} rx={2} fill="#246330" />
      <Circle cx={24} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={32} cy={21} r={1.8} fill="#3A2A1E" />
      <Circle cx={21} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Circle cx={35} cy={25} r={2.2} fill="#FF9AA2" opacity={0.7} />
      <Path d="M24.5 26 Q28 29 31.5 26" stroke="#3A2A1E" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
