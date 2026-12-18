import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { themes, type Look, type Theme } from '@/theme';
import { crossing, curve, type MapProps } from '@/ui/road';
import { SunsetMap } from '@/ui/SunsetMap';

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

const Cabin = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={36} c={c} />
    <Rect x={13} y={-66} width={10} height={26} rx={2} fill={c.roofDark} />
    <Rect x={-27} y={-34} width={54} height={35} rx={4} fill={c.trunkDark} />
    {[-34, -25, -16, -7].map((y) => (
      <Rect key={y} x={-27} y={y} width={54} height={6.5} rx={3} fill={c.trunk} />
    ))}
    <G strokeWidth={8} strokeLinejoin="round">
      <Polygon points="0,-60 -31,-30 31,-30" fill={c.roofDark} stroke={c.roofDark} />
      <Polygon points="0,-64 -31,-35 31,-35" fill={c.roof} stroke={c.roof} />
    </G>
    <Path d="M-17 1 V-20 H-3 V1 Z" fill={c.trunkDark} />
    <Rect x={5} y={-23} width={14} height={13} rx={2} fill={c.hay} stroke={c.trunkDark} strokeWidth={2.5} />
  </>
);

const Tent = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={38} c={c} />
    <G strokeWidth={6} strokeLinejoin="round">
      <Polygon points="-4,-44 -32,-1 32,-1" fill={c.roofDark} stroke={c.roofDark} />
      <Polygon points="-4,-46 -32,-5 20,-5" fill={c.roof} stroke={c.roof} />
    </G>
    <Polygon points="-5,-34 -18,-2 8,-2" fill={c.trunkDark} />
    <Polygon points="-5,-34 -18,-2 -9,-2" fill={c.hay} />
  </>
);

const Campfire = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={18} c={c} />
    <Path d="M0 -34 C4 -24 15 -20 12 -9 Q9 0 0 0 Q-9 0 -12 -9 C-13 -17 -6 -19 -5 -25 Q-2 -24 0 -34 Z" fill={c.roof} />
    <Path d="M1 -20 C3 -14 8 -12 6 -6 Q4 -1 0 -1 Q-5 -1 -6 -6 C-6 -11 0 -13 1 -20 Z" fill={c.hay} />
    <Path d="M-14 -1 L14 4 M14 -1 L-14 4" stroke={c.trunkDark} strokeWidth={6} strokeLinecap="round" />
  </>
);

const Signpost = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={14} c={c} />
    <Rect x={-4} y={-62} width={8} height={64} rx={3} fill={c.trunkDark} />
    <Path d="M-18 -56 H16 L26 -47 L16 -38 H-18 Z" fill={c.hay} />
    <Path d="M18 -34 H-14 L-24 -25 L-14 -16 H18 Z" fill={c.roof} />
  </>
);

const Lookout = ({ c }: { c: Colors }) => (
  <>
    <Shadow rx={28} c={c} />
    <Path d="M-14 -50 L-21 0 M14 -50 L21 0 M-17 -30 L19 -12 M17 -30 L-19 -12" stroke={c.trunkDark} strokeWidth={5} strokeLinecap="round" />
    <Rect x={-19} y={-78} width={38} height={26} rx={3} fill={c.trunk} />
    <Rect x={-12} y={-73} width={24} height={12} rx={2} fill={c.hay} />
    <Rect x={-25} y={-56} width={50} height={8} rx={3} fill={c.trunkDark} />
    <G strokeWidth={6} strokeLinejoin="round">
      <Polygon points="0,-96 -24,-78 24,-78" fill={c.roofDark} stroke={c.roofDark} />
      <Polygon points="0,-99 -24,-81 24,-81" fill={c.roof} stroke={c.roof} />
    </G>
  </>
);

/** What a look puts beside a chapter (by index) instead of the usual landmark. */
const OWN_SCENES: Partial<Record<Look, Record<number, Item[]>>> = {
  fairytale: { 2: [[Castle, 0, 24, 1.1]] },
  hiking: {
    0: [[Cabin, 6, 12, 1.15], [Bush, -22, 24, 0.65]],
    2: [[Tent, 8, 8, 1.1], [Campfire, -24, 30, 0.8]],
    4: [[Rock, 16, 14, 1.2], [Signpost, -14, 26, 1]],
    5: [[Pine, 28, 10, 0.9], [Lookout, -2, 26, 1.1]],
    8: [[Pine, 28, -6, 1.1], [Cabin, -2, 18, 1]],
  },
};

/** A mountain with the light from the left and snow on top. */
const Peak = ({ x, y, half: a, tall: t, c }: { x: number; y: number; half: number; tall: number; c: Colors }) => (
  <G transform={`translate(${x} ${y})`}>
    <Polygon points={`0,${-t} ${-a},0 ${a},0`} fill={c.rock} />
    <Polygon points={`0,${-t} ${a * 0.12},${-t * 0.5} ${-a * 0.1},0 ${a},0`} fill={c.rockDark} />
    <Polygon
      points={[[0, 1], [0.38, 0.62], [0.2, 0.7], [0.06, 0.54], [-0.14, 0.7], [-0.38, 0.62]]
        .map(([px, py]) => `${px * a},${-py * t}`)
        .join(' ')}
      fill={c.cloud}
    />
  </G>
);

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
  return props.theme.look === 'sunset' ? <SunsetMap {...props} /> : <CartoonMap {...props} />;
}

/**
 * A cartoon countryside of rolling hills, one river and plump landmarks. The way already walked is a solid
 * road, the rest is a line of stepping stones. Fairytale adds a smiling sun, a rainbow,
 * flowers and a castle; hiking adds snowy peaks, a camp and autumn trees.
 */
function CartoonMap({ width: w, height, skyHeight: h, road, walked, riverAfter, theme }: MapProps) {
  const c = theme.map;
  const fairy = theme.look === 'fairytale';
  const hiking = theme.look === 'hiking';
  const far = hiking ? h + 26 : h; // the far hills sit lower under the peaks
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
      <Cloud x={w * (hiking ? 0.34 : 0.2)} y={h - 92} s={hiking ? 0.6 : 0.9} c={c} />
      {fairy ? (
        <FairySky w={w} h={h} night={theme === themes.fairytale.dark} c={c} />
      ) : (
        <Cloud x={w * (hiking ? 0.67 : 0.84)} y={h - 84} s={hiking ? 0.5 : 0.7} c={c} />
      )}
      {hiking && (
        <>
          <Peak x={w * 0.5} y={h - 30} half={88} tall={58} c={c} />
          <Peak x={w * 0.16} y={h - 30} half={98} tall={80} c={c} />
          <Peak x={w * 0.84} y={h - 30} half={104} tall={74} c={c} />
        </>
      )}
      <Path
        d={`M0 ${far - 58} C${w * 0.14} ${far - 88} ${w * 0.3} ${far - 98} ${w * 0.46} ${far - 66} S${w * 0.78} ${far - 108} ${w} ${far - 70} V${h} H0 Z`}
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
        return (OWN_SCENES[theme.look]?.[i] ?? SCENES[i % SCENES.length]).map(([Draw, dx, dy, scale], j) => (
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
