import type { CanvasContext } from '../engine/canvas';
import { tx, ty, ts } from '../engine/canvas';

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  x: number, y: number, w: number, h: number,
  color: string,
  alpha: number,
  blur: number,
): void {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = ts(cc, blur);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const rx = tx(cc, x);
  const ry = ty(cc, y);
  const rw = ts(cc, w);
  const rh = ts(cc, h);
  ctx.roundRect(rx - rw / 2, ry - rh / 2, rw, rh, ts(cc, 8));
  ctx.fill();
  ctx.restore();
}
