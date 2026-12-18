import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

import type { Theme } from '@/theme';
import { crossing, curve, type MapProps } from '@/ui/road';

type Colors = Theme['map'];

const LAYER = 150;

/** The colour `t` of the way from `a` to `b` (both #RRGGBB). */
function mix(a: string, b: string, t: number) {
  const part = (i: number) => {
    const [from, to] = [a, b].map((hex) => parseInt(hex.slice(i, i + 2), 16));
    return Math.round(from + (to - from) * t).toString(16).padStart(2, '0');
  };
  return `#${part(1)}${part(3)}${part(5)}`;
}

// Landmarks stand on (0, 0). Flat dark shapes with the low sun on their left side.

const Cypress = ({ c }: { c: Colors }) => (
  <>
    <Path d="M0 -78 C11 -54 13 -22 8 -2 Q0 3 -8 -2 C-13 -22 -11 -54 0 -78 Z" fill={c.leaf} />
    <Path d="M0 -78 C-2 -50 -3 -22 -3 1 Q-6 0 -8 -2 C-13 -22 -11 -54 0 -78 Z" fill={c.leafLight} />
  </>
);

const StonePine = ({ c }: { c: Colors }) => (
  <>
    <Path d="M-3 2 Q4 -22 -1 -44 M1 -26 Q8 -34 14 -42" stroke={c.trunk} strokeWidth={5} strokeLinecap="round" fill="none" />
    <Path d="M-36 -42 C-36 -58 -18 -70 2 -70 C22 -70 38 -58 38 -44 Q20 -36 0 -38 Q-22 -34 -36 -42 Z" fill={c.leaf} />
    <Path d="M-36 -42 C-36 -58 -18 -70 2 -70 C-12 -62 -20 -50 -20 -38 Q-30 -38 -36 -42 Z" fill={c.leafLight} />
  </>
);

const StoneHouse = ({ c }: { c: Colors }) => (
  <>
    <Rect x={-26} y={-36} width={52} height={38} fill={c.wallDark} />
    <Rect x={-26} y={-36} width={18} height={38} fill={c.wall} />
    <Polygon points="-31,-35 -18,-54 18,-54 31,-35" fill={c.roof} />
    <Rect x={-2} y={-26} width={8} height={11} fill={c.hay} />
    <Rect x={13} y={-26} width={8} height={11} fill={c.hay} />
    <Rect x={3} y={-10} width={10} height={12} fill={c.trunk} />
  </>
);

const BellTower = ({ c }: { c: Colors }) => (
  <>
    <Rect x={-11} y={-78} width={22} height={80} fill={c.wallDark} />
    <Rect x={-11} y={-78} width={8} height={80} fill={c.wall} />
    <Polygon points="-14,-77 0,-104 14,-77" fill={c.roof} />
    <Path d="M0 -54 V-64 A4 4 0 0 1 8 -64 V-54 Z" fill={c.hay} />
  </>
);

const Lighthouse = ({ c }: { c: Colors }) => (
  <>
    <Polygon points="0,-89 -90,-112 -90,-72" fill={c.hay} opacity={0.3} />
    <Polygon points="-10,-76 10,-76 15,2 -15,2" fill={c.wallDark} />
    <Polygon points="-10,-76 -3,-76 -4,2 -15,2" fill={c.wall} />
    <Polygon points="-11.5,-56 11.5,-56 13,-38 -13,-38" fill={c.roof} />
    <Rect x={-7} y={-96} width={14} height={18} fill={c.hay} />
    <Rect x={-14} y={-79} width={28} height={5} rx={2} fill={c.trunk} />
    <Polygon points="-11,-95 0,-108 11,-95" fill={c.roof} />
  </>
);

type Item = [draw: (p: { c: Colors }) => React.ReactNode, dx: number, dy: number, scale: number];

/** What stands beside each chapter, back to front. Indexed by chapter, so the map never changes. */
const SCENES: Item[][] = [
  [[Cypress, 30, 2, 0.8], [StoneHouse, -4, 20, 1]],
  [[StonePine, 0, 22, 1.1]],
  [[Cypress, -18, 6, 0.8], [Cypress, 6, 20, 1.1], [Cypress, 26, 12, 0.7]],
  [[Lighthouse, 4, 26, 1]],
  [[StonePine, 2, 24, 0.9]],
  [[BellTower, 20, 10, 0.95], [StoneHouse, -12, 24, 0.9]],
  [[Cypress, -10, 22, 1.1], [Cypress, 14, 14, 0.8]],
  [[StonePine, 12, 4, 0.8], [StonePine, -12, 28, 1.05]],
  [[StoneHouse, 18, 2, 0.8], [StoneHouse, -14, 22, 0.95]],
  [[Cypress, 24, 10, 0.9], [StonePine, -8, 24, 0.9]],
];

/**
 * The map of the "Suton" look: the sun sets behind islands, and the coast steps down towards the reader in
 * layers of one colour running into another. The way walked is a solid line, the rest a dotted one.
 */
export function SunsetMap({ width: w, height, skyHeight: h, road, walked, riverAfter, theme }: MapProps) {
  const c = theme.map;
  const nodes = road.slice(1, -1);
  const river = crossing(road, riverAfter, w);
  const end = road[road.length - 1];
  const layers = Math.ceil((height - h) / LAYER);
  const sun = { x: w * 0.27, y: h - 52 };

  return (
    <Svg width={w} height={height} style={{ position: 'absolute' }} accessible={false}>
      <Rect width={w} height={h} fill={c.sky} />
      {[150, 104, 66].map((r) => (
        <Circle key={r} cx={sun.x} cy={sun.y} r={r} fill={c.cloud} opacity={0.3} />
      ))}
      <Circle cx={sun.x} cy={sun.y} r={38} fill={c.hay} />

      {/* islands on the horizon, the sea with the sun's reflection, a sailing boat */}
      <Path
        d={`M${w * 0.42} ${h - 44} Q${w * 0.56} ${h - 84} ${w * 0.7} ${h - 64} T${w + 10} ${h - 72} V${h - 44} Z`}
        fill={c.hillFar}
      />
      <Path d={`M-10 ${h - 44} V${h - 58} Q${w * 0.1} ${h - 66} ${w * 0.2} ${h - 44} Z`} fill={c.hill} />
      <Rect y={h - 46} width={w} height={80} fill={c.water} />
      <Path
        d={[[26, 6], [17, 15], [22, 24], [10, 33]]
          .map(([half, dy]) => `M${sun.x - half} ${h - 46 + dy} H${sun.x + half}`)
          .join(' ')}
        stroke={c.foam}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <G transform={`translate(${w * 0.63} ${h - 28})`}>
        <Path d="M2 -30 V-3 H20 Z M-2 -24 V-3 H-13 Z" fill={c.cloud} />
        <Path d="M-17 0 H21 Q17 8 11 8 H-9 Q-15 8 -17 0 Z" fill={c.trunk} />
      </G>

      {Array.from({ length: layers }, (_, i) => {
        const y = h - 2 + i * LAYER;
        const [left, right] = i % 2 ? [-26, 34] : [14, -20];
        return (
          <Path
            key={i}
            d={`M0 ${y + left} C${w * 0.28} ${y + left * 2} ${w * 0.62} ${y + right * 1.7} ${w} ${y + right} V${height} H0 Z`}
            fill={mix(c.grass, c.grassDark, i / Math.max(1, layers - 1))}
          />
        );
      })}

      <Path d={river.path} stroke={c.waterEdge} strokeWidth={44} fill="none" />
      <Path d={river.path} stroke={c.water} strokeWidth={36} fill="none" />
      <Path
        d={curve(road.slice(walked))}
        stroke={c.road}
        strokeWidth={7}
        strokeDasharray="0.1 17"
        strokeLinecap="round"
        fill="none"
      />
      <Path d={curve(road.slice(0, walked + 1))} stroke={c.road} strokeWidth={16} fill="none" strokeLinecap="round" />

      <G transform={`translate(${river.x} ${river.y}) rotate(${river.turn})`}>
        <Rect x={-19} y={-34} width={38} height={68} rx={3} fill={c.wallDark} />
        <Rect x={-12} y={-34} width={24} height={68} fill={c.wall} />
      </G>

      {nodes.map((p, i) => {
        const x = p.x > w / 2 ? w * 0.19 : w * 0.82;
        return SCENES[i % SCENES.length].map(([Draw, dx, dy, scale], j) => (
          <G key={`${i}-${j}`} transform={`translate(${x + dx} ${p.y + dy}) scale(${scale})`}>
            <Ellipse cy={1} rx={24} ry={5} fill={c.leafDark} opacity={0.35} />
            <Draw c={c} />
          </G>
        ));
      })}

      {/* finish flag left of the final node (the trail arrives from the right) */}
      <G transform={`translate(${end.x - 108} ${end.y + 14})`}>
        <Rect x={-2.5} y={-84} width={5} height={86} rx={2} fill={c.road} />
        <Polygon points="2,-84 48,-68 2,-52" fill={c.roof} />
      </G>
    </Svg>
  );
}
