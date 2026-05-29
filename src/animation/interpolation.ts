import type { EdgePoint } from '../edges/routing';

export interface PathSegment {
  from: EdgePoint;
  to: EdgePoint;
  length: number;
  cumLength: number;
}

export function buildPath(from: EdgePoint, to: EdgePoint, waypoints?: [number, number][]): PathSegment[] {
  const points: EdgePoint[] = [from];
  if (waypoints) {
    for (const [x, y] of waypoints) points.push({ x, y });
  }
  points.push(to);

  const segments: PathSegment[] = [];
  let cum = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.sqrt(dx * dx + dy * dy);
    cum += len;
    segments.push({ from: points[i], to: points[i + 1], length: len, cumLength: cum });
  }
  return segments;
}

export function totalLength(segments: PathSegment[]): number {
  return segments.length > 0 ? segments[segments.length - 1].cumLength : 0;
}

export function interpolate(segments: PathSegment[], t: number): { point: EdgePoint; angle: number } {
  const total = totalLength(segments);
  const dist = t * total;

  for (const seg of segments) {
    if (dist <= seg.cumLength) {
      const segStart = seg.cumLength - seg.length;
      const segT = seg.length > 0 ? (dist - segStart) / seg.length : 0;
      const x = seg.from.x + (seg.to.x - seg.from.x) * segT;
      const y = seg.from.y + (seg.to.y - seg.from.y) * segT;
      const angle = Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x);
      return { point: { x, y }, angle };
    }
  }

  const last = segments[segments.length - 1];
  return {
    point: last.to,
    angle: Math.atan2(last.to.y - last.from.y, last.to.x - last.from.x),
  };
}
