import type { CanvasContext } from '../engine/canvas';
import type { Theme } from '../engine/theme';
import { tx, ty, ts } from '../engine/canvas';
import type { EdgePoint } from './routing';

export function drawBadge(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  theme: Theme,
  pos: EdgePoint,
  num: number,
  color: string,
): void {
  const r = ts(cc, 12);
  const cx = tx(cc, pos.x);
  const cy = ty(cc, pos.y);

  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.bright;
  ctx.font = `bold ${ts(cc, 10)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), cx, cy);
  ctx.restore();
}
