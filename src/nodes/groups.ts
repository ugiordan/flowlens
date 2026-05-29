import type { CanvasContext } from '../engine/canvas';
import type { Theme } from '../engine/theme';
import type { NodeDef } from '../schema/types';
import { tx, ty, ts } from '../engine/canvas';

export function drawGroup(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  theme: Theme,
  node: NodeDef,
  children: NodeDef[],
  isGlowing: boolean,
): void {
  if (children.length === 0 && node.x === undefined) return;

  let gx: number, gy: number, gw: number, gh: number;

  if (node.x !== undefined && node.y !== undefined && node.w && node.h) {
    gx = node.x;
    gy = node.y;
    gw = node.w;
    gh = node.h;
  } else {
    const pad = 40;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of children) {
      if (c.x === undefined || c.y === undefined) continue;
      const hw = (c.w || 140) / 2;
      const hh = (c.h || 60) / 2;
      minX = Math.min(minX, c.x - hw);
      minY = Math.min(minY, c.y - hh);
      maxX = Math.max(maxX, c.x + hw);
      maxY = Math.max(maxY, c.y + hh);
    }
    gw = maxX - minX + pad * 2;
    gh = maxY - minY + pad * 2;
    gx = minX - pad + gw / 2;
    gy = minY - pad + gh / 2;
  }

  const color = node.color || '#30363d';
  const rx = tx(cc, gx) - ts(cc, gw) / 2;
  const ry = ty(cc, gy) - ts(cc, gh) / 2;
  const rw = ts(cc, gw);
  const rh = ts(cc, gh);
  const radius = ts(cc, node.type === 'boundary' ? 14 : 10);

  ctx.save();

  if (isGlowing) {
    ctx.shadowColor = color;
    ctx.shadowBlur = ts(cc, 22);
  }

  ctx.setLineDash(node.type === 'boundary' ? [ts(cc, 10), ts(cc, 8)] : [ts(cc, 7), ts(cc, 5)]);
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2.5);
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, radius);
  ctx.stroke();

  if (node.label) {
    ctx.setLineDash([]);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `${ts(cc, 11)}px system-ui, sans-serif`;
    ctx.fillStyle = theme.dim;
    ctx.fillText(node.label, rx + ts(cc, 12), ry + ts(cc, 8));
  }

  ctx.restore();
}
