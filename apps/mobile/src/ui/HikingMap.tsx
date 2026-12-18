import Svg, { Circle, G, Path, Polygon, Rect } from 'react-native-svg';

import type { Theme } from '@/theme';
import { crossing, curve, type MapProps } from '@/ui/road';

type Colors = Theme['map'];

const Tree = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: Colors }) => (
  <G>
    <Rect x={x - 4 * s} y={y} width={8 * s} height={18 * s} rx={3 * s} fill={c.trunk} />
    <Circle cx={x} cy={y - 6 * s} r={20 * s} fill={c.leafDark} />
    <Circle cx={x - 4 * s} cy={y - 10 * s} r={15 * s} fill={c.leaf} />
  </G>
);

const Pine = ({ x, y, s = 1, c }: { x: number; y: number; s?: number; c: Colors }) => (
  <G>
    <Rect x={x - 3 * s} y={y + 8 * s} width={6 * s} height={12 * s} fill={c.trunk} />
    <Polygon points={`${x},${y - 34 * s} ${x - 20 * s},${y + 10 * s} ${x + 20 * s},${y + 10 * s}`} fill={c.leafDark} />
    <Polygon points={`${x},${y - 34 * s} ${x - 12 * s},${y - 4 * s} ${x + 14 * s},${y - 4 * s}`} fill={c.leaf} />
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
  <G stroke={c.grassDark} fill="none">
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

/** The map for teens and adults: a quiet hiking map. The way walked is a solid road, the rest a dotted trail. */
export function HikingMap({ width: w, height, skyHeight: h, road, walked, riverAfter, theme }: MapProps) {
  const c = theme.map;
  const behind = curve(road.slice(0, walked + 1));
  const nodes = road.slice(1, -1);
  const river = crossing(road, riverAfter, w);
  const end = road[road.length - 1];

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

      <Path d={river.path} stroke={c.waterEdge} strokeWidth={36} fill="none" />
      <Path d={river.path} stroke={c.water} strokeWidth={30} fill="none" />
      <G transform={`translate(${river.x} ${river.y}) rotate(${river.turn})`}>
        <Rect x={-17} y={-30} width={34} height={60} fill={c.trunk} />
        <Rect x={-13} y={-30} width={26} height={60} fill={c.road} />
      </G>

      <Path
        d={curve(road.slice(walked))}
        stroke={c.trunkDark}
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
