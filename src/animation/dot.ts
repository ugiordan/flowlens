import type { CanvasContext } from '../engine/canvas';
import { tx, ty, ts } from '../engine/canvas';
import type { PathSegment } from './interpolation';
import { interpolate } from './interpolation';

export interface DotState {
  segments: PathSegment[];
  t: number;
  color: string;
  active: boolean;
}

export function drawDot(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  dot: DotState,
): void {
  if (!dot.active) return;

  const { point, angle } = interpolate(dot.segments, dot.t);
  const px = tx(cc, point.x);
  const py = ty(cc, point.y);

  // Progressive trail
  if (dot.t > 0.05) {
    const trailStart = interpolate(dot.segments, Math.max(0, dot.t - 0.15));
    const gradient = ctx.createLinearGradient(
      tx(cc, trailStart.point.x), ty(cc, trailStart.point.y), px, py,
    );
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(1, dot.color + '88');
    ctx.save();
    ctx.strokeStyle = gradient;
    ctx.lineWidth = ts(cc, 3);
    ctx.beginPath();
    ctx.moveTo(tx(cc, trailStart.point.x), ty(cc, trailStart.point.y));
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.restore();
  }

  // Pentagon packet
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);

  const w = ts(cc, 13);
  const h = ts(cc, 7);

  ctx.shadowColor = dot.color;
  ctx.shadowBlur = ts(cc, 16);
  ctx.fillStyle = dot.color;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w * 0.2, -h / 2);
  ctx.lineTo(-w / 2, -h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.lineTo(w * 0.2, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
