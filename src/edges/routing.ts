import type { NodeDef, ArrowStep } from '../schema/types';

export interface EdgePoint {
  x: number;
  y: number;
}

export function edgePoint(node: NodeDef, toward: EdgePoint, step?: ArrowStep, isFrom?: boolean): EdgePoint {
  const nx = node.x!;
  const ny = node.y!;
  const hw = (node.w || 140) / 2;
  const hh = (node.h || 60) / 2;

  if (step && isFrom) {
    if (step.fromRight) return { x: nx + hw, y: ny + (step.yOff || 0) };
    if (step.fromLeft) return { x: nx - hw, y: ny + (step.yOff || 0) };
    if (step.fromTop) return { x: nx + (step.fromXOff || 0), y: ny - hh };
    if (step.fromBottom) return { x: nx + (step.fromXOff || 0), y: ny + hh };
  }
  if (step && !isFrom) {
    if (step.toRight) return { x: nx + hw, y: ny + (step.yOff || 0) };
    if (step.toLeft) return { x: nx - hw, y: ny + (step.yOff || 0) };
    if (step.toTop) return { x: nx + (step.toXOff || 0), y: ny - hh };
    if (step.toBottom) return { x: nx + (step.toXOff || 0), y: ny + hh };
  }

  const dx = toward.x - nx;
  const dy = toward.y - ny;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx * hh > absDy * hw) {
    return { x: dx > 0 ? nx + hw : nx - hw, y: ny + dy * hw / (absDx || 1) };
  } else {
    return { x: nx + dx * hh / (absDy || 1), y: dy > 0 ? ny + hh : ny - hh };
  }
}

export function edgeMidpoint(from: EdgePoint, to: EdgePoint, waypoints?: [number, number][]): EdgePoint {
  if (waypoints && waypoints.length > 0) {
    const mid = Math.floor(waypoints.length / 2);
    return { x: waypoints[mid][0], y: waypoints[mid][1] };
  }
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}
