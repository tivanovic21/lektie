import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import { useTheme, type Theme } from '@/theme';

export type Point = { x: number; y: number };
type Colors = Theme['map'];

/** A smooth curve through the points (vertical S-bends between each pair). */
function curve(points: Point[]) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`;
      const prev = points[i - 1];
      const midY = (prev.y + p.y) / 2;
      return `C${prev.x} ${midY} ${p.x} ${midY} ${p.x} ${p.y}`;
    })
    .join(' ');
}

const Tree = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: Colors }) => (
  <G>
    <Rect x={x - 4 * s} y={y} width={8 * s} height={18 * s} rx={3 * s} fill={c.trunk} />
    <Circle cx={x} cy={y - 6 * s} r={20 * s} fill={c.treeDark} />
    <Circle cx={x - 4 * s} cy={y - 10 * s} r={15 * s} fill={c.tree} />
  </G>
);

const Pine = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: Colors }) => (
  <G>
    <Rect x={x - 3 * s} y={y + 8 * s} width={6 * s} height={12 * s} fill={c.trunk} />
    <Polygon points={`${x},${y - 34 * s} ${x - 20 * s},${y + 10 * s} ${x + 20 * s},${y + 10 * s}`} fill={c.treeDark} />
    <Polygon points={`${x},${y - 34 * s} ${x - 12 * s},${y - 4 * s} ${x + 14 * s},${y - 4 * s}`} fill={c.tree} />
  </G>
);

const House = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: Colors }) => (
  <G>
    <Rect x={x - 22 * s} y={y - 18 * s} width={44 * s} height={34 * s} rx={4 * s} fill={c.wall} />
    <Polygon points={`${x - 28 * s},${y - 16 * s} ${x},${y - 42 * s} ${x + 28 * s},${y - 16 * s}`} fill={c.roof} />
    <Rect x={x - 7 * s} y={y - 2 * s} width={14 * s} height={18 * s} rx={3 * s} fill={c.trunk} />
    <Rect x={x + 9 * s} y={y - 12 * s} width={9 * s} height={9 * s} rx={2 * s} fill={c.water} />
  </G>
);

/** Height lines of a small rise, like on a hiking map. */
const Contours = ({ x, y, size, turn, c }: { x: number; y: number; size: number; turn: number; c: Colors }) => (
  <G stroke={c.contour} fill="none">
    {[size, size * 0.7, size * 0.4].map((s) => (
      <Path
        key={s}
        // the stroke is scaled too: dividing keeps every line 2 wide
        strokeWidth={2 / s}
        transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}
        d="M-92 6 C-96 -34 -44 -52 -4 -44 C44 -36 92 -40 96 -2 C100 34 48 46 8 42 C-36 38 -88 44 -92 6 Z"
      />
    ))}
  </G>
);

/** A few landmarks beside the trail; null leaves the chapter quiet. Indexed by chapter, so the map never changes. */
const SCENES: (((x: number, y: number, c: Colors) => React.ReactNode) | null)[] = [
  (x, y, c) => <House x={x} y={y} c={c} />,
  (x, y, c) => (
    <>
      <Tree x={x - 14} y={y} s={0.9} c={c} />
      <Tree x={x + 18} y={y + 14} s={0.65} c={c} />
    </>
  ),
  null,
  (x, y, c) => (
    <>
      <Pine x={x - 16} y={y} c={c} />
      <Pine x={x + 12} y={y + 14} s={0.75} c={c} />
    </>
  ),
  null,
  (x, y, c) => (
    <>
      <Pine x={x - 22} y={y + 6} s={0.8} c={c} />
      <Pine x={x + 2} y={y - 6} s={0.95} c={c} />
      <Pine x={x + 24} y={y + 12} s={0.65} c={c} />
    </>
  ),
  (x, y, c) => <Tree x={x} y={y} c={c} />,
  null,
  (x, y, c) => (
    <>
      <House x={x - 8} y={y} s={0.85} c={c} />
      <Tree x={x + 30} y={y + 6} s={0.6} c={c} />
    </>
  ),
  null,
];

/**
 * The map behind the chapter nodes, drawn like a quiet hiking map: far hills, height lines, one river and a
 * few landmarks. The way already walked is a solid road, the rest is a dotted trail.
 */
export function MapScenery({
  width: w,
  height,
  skyHeight,
  road,
  walked,
  riverAfter,
}: {
  width: number;
  height: number;
  skyHeight: number;
  /** Road points: start, each node centre, finish. */
  road: Point[];
  /** Index in `road` of the point the reader stands at. */
  walked: number;
  /** Road index after which the river crosses. */
  riverAfter: number;
}) {
  const c = useTheme().map;
  const behind = curve(road.slice(0, walked + 1));
  const nodes = road.slice(1, -1);
  const a = road[riverAfter];
  const b = road[riverAfter + 1];
  const river = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const riverPath = `M-20 ${river.y - 8} C${w * 0.3} ${river.y - 40} ${w * 0.6} ${river.y + 30} ${w + 20} ${river.y - 2}`;
  // the bridge follows the trail's direction where it crosses
  const lean = (28 * 2 * (b.x - a.x)) / (b.y - a.y);
  const bridge = `M${river.x - lean} ${river.y - 28} L${river.x + lean} ${river.y + 28}`;
  const end = road[road.length - 1];
  const h = skyHeight;

  return (
    <Svg width={w} height={height} style={{ position: 'absolute' }} accessible={false}>
      <Rect width={w} height={height} fill={c.grass} />
      <Rect width={w} height={h} fill={c.sky} />
      <Path
        d={`M0 ${h - 62} C${w * 0.14} ${h - 100} ${w * 0.3} ${h - 104} ${w * 0.46} ${h - 70} S${w * 0.78} ${h - 112} ${w} ${h - 78} V${h} H0 Z`}
        fill={c.hillFar}
      />
      <Path
        d={`M0 ${h - 30} Q${w * 0.25} ${h - 70} ${w * 0.5} ${h - 32} T${w} ${h - 40} V${h} H0 Z`}
        fill={c.hill}
      />
      <Path
        d={`M0 ${h + 6} Q${w * 0.3} ${h - 16} ${w * 0.6} ${h - 2} T${w} ${h - 8} V${h + 20} H0 Z`}
        fill={c.grass}
      />

      {/* on the free side of the trail, under the landmark */}
      {nodes.map((p, i) =>
        i === riverAfter - 1 ? null : (
          <Contours
            key={i}
            x={p.x > w / 2 ? w * 0.12 : w * 0.88}
            y={p.y + [14, 30, -6][i % 3]}
            size={[1, 0.7, 1.3, 0.85][i % 4]}
            turn={[-12, 160, 24, 205, -30][i % 5]}
            c={c}
          />
        ),
      )}

      <Path d={riverPath} stroke={c.waterEdge} strokeWidth={36} fill="none" />
      <Path d={riverPath} stroke={c.water} strokeWidth={30} fill="none" />
      <Path d={bridge} stroke={c.trunk} strokeWidth={34} />
      <Path d={bridge} stroke={c.road} strokeWidth={26} />

      <Path
        d={curve(road.slice(walked))}
        stroke={c.trail}
        strokeWidth={7}
        strokeDasharray="0.1 17"
        strokeLinecap="round"
        fill="none"
      />
      <Path d={behind} stroke={c.roadEdge} strokeWidth={32} fill="none" strokeLinecap="round" />
      <Path d={behind} stroke={c.road} strokeWidth={26} fill="none" strokeLinecap="round" />

      {nodes.map((p, i) => {
        const x = p.x > w / 2 ? w * 0.2 : w * 0.8;
        return <G key={i}>{SCENES[i % SCENES.length]?.(x, p.y + 6, c)}</G>;
      })}

      {/* finish flag left of the final node (the trail arrives from the right) */}
      <Rect x={end.x - 92} y={end.y - 64} width={5} height={70} rx={2} fill={c.trunk} />
      <Polygon
        points={`${end.x - 87},${end.y - 64} ${end.x - 50},${end.y - 52} ${end.x - 87},${end.y - 40}`}
        fill={c.roof}
      />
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
