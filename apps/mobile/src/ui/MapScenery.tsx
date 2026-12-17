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

const Cloud = ({ x, y, s, c }: { x: number; y: number; s: number; c: Colors }) => (
  <G fill={c.cloud}>
    <Ellipse cx={x} cy={y} rx={26 * s} ry={14 * s} />
    <Circle cx={x - 12 * s} cy={y - 8 * s} r={12 * s} />
    <Circle cx={x + 8 * s} cy={y - 12 * s} r={15 * s} />
  </G>
);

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

const Flowers = ({ x, y, c }: { x: number; y: number; c: Colors }) => (
  <G>
    {[
      [0, 0, c.flower],
      [14, 8, c.flower2],
      [-12, 10, c.sun],
      [6, 18, c.flower],
      [-4, -10, c.flower2],
    ].map(([dx, dy, fill], i) => (
      <Circle key={i} cx={x + (dx as number)} cy={y + (dy as number)} r={4.5} fill={fill as string} />
    ))}
  </G>
);

const Bush = ({ x, y, c }: { x: number; y: number; c: Colors }) => (
  <G fill={c.tree}>
    <Circle cx={x - 12} cy={y} r={12} />
    <Circle cx={x + 4} cy={y - 6} r={15} />
    <Circle cx={x + 18} cy={y + 2} r={10} />
  </G>
);

/** What grows beside chapter i. Index into this by chapter so the map never changes. */
const SCENES: ((x: number, y: number, c: Colors) => React.ReactNode)[] = [
  (x, y, c) => (
    <>
      <House x={x} y={y} c={c} />
      <Flowers x={x + 34} y={y + 26} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Tree x={x - 16} y={y} c={c} />
      <Tree x={x + 22} y={y + 18} s={0.8} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Bush x={x} y={y + 10} c={c} />
      <Flowers x={x - 4} y={y - 26} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Pine x={x - 18} y={y} c={c} />
      <Pine x={x + 14} y={y + 16} s={0.8} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <House x={x - 10} y={y} s={0.85} c={c} />
      <House x={x + 30} y={y + 28} s={0.7} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Pine x={x - 22} y={y + 6} s={0.9} c={c} />
      <Pine x={x + 4} y={y - 8} c={c} />
      <Pine x={x + 28} y={y + 14} s={0.75} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Tree x={x} y={y} c={c} />
      <Flowers x={x + 30} y={y + 30} c={c} />
    </>
  ),
  (x, y, c) => (
    <>
      <Bush x={x - 6} y={y} c={c} />
      <Tree x={x + 26} y={y - 10} s={0.75} c={c} />
    </>
  ),
  (x, y, c) => <House x={x} y={y} c={c} />,
  (x, y, c) => (
    <>
      <Flowers x={x - 14} y={y} c={c} />
      <Flowers x={x + 18} y={y + 14} c={c} />
    </>
  ),
];

/**
 * The journey map behind the chapter nodes: sky and hills on top, a sandy road through
 * every node, a river with a bridge, and scenery beside each chapter.
 */
export function MapScenery({
  width,
  height,
  skyHeight,
  road,
  riverAfter,
}: {
  width: number;
  height: number;
  skyHeight: number;
  /** Road points: start, each node centre, finish. */
  road: Point[];
  /** Road index after which the river crosses. */
  riverAfter: number;
}) {
  const c = useTheme().map;
  const d = curve(road);
  const nodes = road.slice(1, -1);
  const a = road[riverAfter];
  const b = road[riverAfter + 1];
  const river = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const w = width;
  const end = road[road.length - 1];

  return (
    <Svg width={w} height={height} style={{ position: 'absolute' }} accessible={false}>
      <Rect width={w} height={height} fill={c.grass} />
      <Rect width={w} height={skyHeight} fill={c.sky} />
      <Circle cx={w - 56} cy={skyHeight - 92} r={26} fill={c.sun} />
      <Cloud x={70} y={skyHeight - 70} s={1} c={c} />
      <Cloud x={w * 0.62} y={skyHeight - 96} s={0.8} c={c} />
      <Path
        d={`M0 ${skyHeight - 30} Q${w * 0.25} ${skyHeight - 70} ${w * 0.5} ${skyHeight - 32} T${w} ${skyHeight - 40} V${skyHeight + 2} H0 Z`}
        fill={c.hill}
      />
      <Rect y={skyHeight} width={w} height={height - skyHeight} fill={c.grass} />

      {/* grass texture */}
      {nodes.map((p, i) => (
        <G key={i} fill={c.grassDark}>
          <Ellipse cx={(p.x + w * 0.37 * (i % 2 ? 1 : -1) + w) % w} cy={p.y + 52} rx={46} ry={14} />
          <Ellipse cx={(i * 97) % w} cy={p.y - 40} rx={30} ry={9} />
        </G>
      ))}

      <Path
        d={`M0 ${river.y - 10} C${w * 0.3} ${river.y - 40} ${w * 0.6} ${river.y + 30} ${w} ${river.y}`}
        stroke={c.waterEdge}
        strokeWidth={44}
        fill="none"
      />
      <Path
        d={`M0 ${river.y - 10} C${w * 0.3} ${river.y - 40} ${w * 0.6} ${river.y + 30} ${w} ${river.y}`}
        stroke={c.water}
        strokeWidth={34}
        fill="none"
      />

      <Path d={d} stroke={c.roadEdge} strokeWidth={46} fill="none" strokeLinecap="round" />
      <Path d={d} stroke={c.road} strokeWidth={38} fill="none" strokeLinecap="round" />
      <Path
        d={d}
        stroke={c.roadLine}
        strokeWidth={4}
        strokeDasharray="10 14"
        fill="none"
        strokeLinecap="round"
      />

      {/* bridge rails where the road crosses the river */}
      <G stroke={c.trunk} strokeWidth={5} strokeLinecap="round">
        <Path d={`M${river.x - 26} ${river.y - 26} V${river.y + 22}`} />
        <Path d={`M${river.x + 26} ${river.y - 26} V${river.y + 22}`} />
      </G>

      {nodes.map((p, i) => {
        // Scenery sits on the side the road is not bending towards.
        const x = p.x > w / 2 ? w * 0.2 : w * 0.8;
        return <G key={i}>{SCENES[i % SCENES.length](x, p.y + 6, c)}</G>;
      })}

      {/* finish flag on the grass left of the final node (the road arrives from the right) */}
      <G>
        <Rect x={end.x - 92} y={end.y - 64} width={5} height={70} rx={2} fill={c.trunk} />
        <Polygon
          points={`${end.x - 87},${end.y - 64} ${end.x - 50},${end.y - 52} ${end.x - 87},${end.y - 40}`}
          fill={c.roof}
        />
        <Flowers x={end.x - 110} y={end.y + 16} c={c} />
      </G>
    </Svg>
  );
}

/** Hlapić on his journey, standing beside the next step. (x, y) is where his feet meet the grass. */
export function Hlapic({ x, y }: { x: number; y: number }) {
  return (
    <Svg
      width={56}
      height={72}
      viewBox="0 0 56 72"
      style={{ position: 'absolute', left: x - 28, top: y - 66 }}
      pointerEvents="none"
      accessible={false}>
      <Ellipse cx={28} cy={68} rx={16} ry={4} fill="rgba(0,0,0,0.15)" />
      {/* bundle on a stick over his shoulder */}
      <Path d="M18 34 L46 14" stroke="#8A5A2B" strokeWidth={3} strokeLinecap="round" />
      <Circle cx={46} cy={16} r={8} fill="#E5484D" />
      <Circle cx={43} cy={13} r={2} fill="#FFFFFF" opacity={0.8} />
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
