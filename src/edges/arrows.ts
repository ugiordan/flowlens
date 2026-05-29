import type { CanvasContext } from '../engine/canvas';
import { tx, ty, ts } from '../engine/canvas';
import type { EdgePoint } from './routing';

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  from: EdgePoint,
  to: EdgePoint,
  color: string,
  waypoints?: [number, number][],
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2.5);
  ctx.beginPath();
  ctx.moveTo(tx(cc, from.x), ty(cc, from.y));

  if (waypoints) {
    for (const [wx, wy] of waypoints) {
      ctx.lineTo(tx(cc, wx), ty(cc, wy));
    }
  }
  ctx.lineTo(tx(cc, to.x), ty(cc, to.y));
  ctx.stroke();

  const lastX = waypoints?.length ? waypoints[waypoints.length - 1][0] : from.x;
  const lastY = waypoints?.length ? waypoints[waypoints.length - 1][1] : from.y;
  const angle = Math.atan2(to.y - lastY, to.x - lastX);
  const headLen = ts(cc, 10);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(tx(cc, to.x), ty(cc, to.y));
  ctx.lineTo(
    tx(cc, to.x) - headLen * Math.cos(angle - 0.4),
    ty(cc, to.y) - headLen * Math.sin(angle - 0.4),
  );
  ctx.lineTo(
    tx(cc, to.x) - headLen * Math.cos(angle + 0.4),
    ty(cc, to.y) - headLen * Math.sin(angle + 0.4),
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
