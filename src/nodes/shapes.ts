import type { CanvasContext } from '../engine/canvas';
import type { Theme } from '../engine/theme';
import type { NodeDef } from '../schema/types';
import { tx, ty, ts } from '../engine/canvas';
import { drawLabel } from './labels';
import { drawGlow } from './glow';

export function drawNode(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  theme: Theme,
  id: string,
  node: NodeDef,
  isActive: boolean,
  glowAlpha: number,
): void {
  const x = node.x!;
  const y = node.y!;
  const w = node.w!;
  const h = node.h!;
  const color = node.color || '#58a6ff';

  if (isActive || glowAlpha > 0) {
    drawGlow(ctx, cc, x, y, w, h, color, glowAlpha || 0.4, 16);
  }

  ctx.save();
  const rx = tx(cc, x) - ts(cc, w) / 2;
  const ry = ty(cc, y) - ts(cc, h) / 2;
  const rw = ts(cc, w);
  const rh = ts(cc, h);

  switch (node.type) {
    case 'icon':
      drawIcon(ctx, cc, theme, x, y, w, color, node.label);
      break;
    case 'hexagon':
      drawHexagon(ctx, cc, rx, ry, rw, rh, color);
      drawLabel(ctx, cc, theme, x, y, node.label, node.sublabel);
      break;
    case 'barrel':
      drawBarrel(ctx, cc, rx, ry, rw, rh, color);
      drawLabel(ctx, cc, theme, x, y, node.label, node.sublabel);
      break;
    default: // box
      drawBox(ctx, cc, rx, ry, rw, rh, color);
      drawLabel(ctx, cc, theme, x, y, node.label, node.sublabel);
      break;
  }

  ctx.restore();
}

function drawBox(
  ctx: CanvasRenderingContext2D, cc: CanvasContext,
  rx: number, ry: number, rw: number, rh: number,
  color: string,
): void {
  const r = ts(cc, 8);
  ctx.fillStyle = color + '1a';
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, r);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2);
  ctx.stroke();
}

function drawIcon(
  ctx: CanvasRenderingContext2D, cc: CanvasContext, theme: Theme,
  x: number, y: number, size: number, color: string, label: string,
): void {
  const r = ts(cc, size / 2);
  const cx = tx(cc, x);
  const cy = ty(cc, y);
  ctx.fillStyle = color + '1a';
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${ts(cc, 20)}px system-ui`;
  ctx.fillStyle = theme.text;
  ctx.fillText('\u{1F464}', cx, cy - ts(cc, 6));
  ctx.font = `${ts(cc, 12)}px system-ui, sans-serif`;
  ctx.fillStyle = theme.text;
  ctx.fillText(label, cx, cy + ts(cc, 16));
}

function drawHexagon(
  ctx: CanvasRenderingContext2D, cc: CanvasContext,
  rx: number, ry: number, rw: number, rh: number,
  color: string,
): void {
  const cx = rx + rw / 2;
  const cy = ry + rh / 2;
  const hw = rw / 2;
  const hh = rh / 2;
  const indent = hw * 0.25;
  ctx.beginPath();
  ctx.moveTo(cx - hw + indent, cy - hh);
  ctx.lineTo(cx + hw - indent, cy - hh);
  ctx.lineTo(cx + hw, cy);
  ctx.lineTo(cx + hw - indent, cy + hh);
  ctx.lineTo(cx - hw + indent, cy + hh);
  ctx.lineTo(cx - hw, cy);
  ctx.closePath();
  ctx.fillStyle = color + '1a';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2);
  ctx.stroke();
}

function drawBarrel(
  ctx: CanvasRenderingContext2D, cc: CanvasContext,
  rx: number, ry: number, rw: number, rh: number,
  color: string,
): void {
  const ell = rh * 0.15;
  ctx.beginPath();
  ctx.ellipse(rx + rw / 2, ry + ell, rw / 2, ell, 0, Math.PI, 0);
  ctx.lineTo(rx + rw, ry + rh - ell);
  ctx.ellipse(rx + rw / 2, ry + rh - ell, rw / 2, ell, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = color + '1a';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = ts(cc, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rx + rw / 2, ry + ell, rw / 2, ell, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.stroke();
}
