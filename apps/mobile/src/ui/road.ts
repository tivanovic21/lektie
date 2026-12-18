import type { Theme } from '@/theme';

export type Point = { x: number; y: number };

export type MapProps = {
  width: number;
  height: number;
  skyHeight: number;
  /** Road points: start, each node centre, finish. */
  road: Point[];
  /** Index in `road` of the point the reader stands at. */
  walked: number;
  /** Road index after which the river crosses. */
  riverAfter: number;
  theme: Theme;
};

/** A smooth curve through the points (vertical S-bends between each pair). */
export function curve(points: Point[]) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`;
      const prev = points[i - 1];
      const midY = (prev.y + p.y) / 2;
      return `C${prev.x} ${midY} ${p.x} ${midY} ${p.x} ${p.y}`;
    })
    .join(' ');
}

/** Where the river crosses the road, its path, and the road's direction there in degrees. */
export function crossing(road: Point[], riverAfter: number, w: number) {
  const a = road[riverAfter];
  const b = road[riverAfter + 1];
  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;
  return {
    x,
    y,
    path: `M-20 ${y - 8} C${w * 0.3} ${y - 40} ${w * 0.6} ${y + 30} ${w + 20} ${y - 2}`,
    turn: (Math.atan2(2 * (a.x - b.x), b.y - a.y) * 180) / Math.PI,
  };
}
