import type { CanvasContext } from '../engine/canvas';
import type { Theme } from '../engine/theme';
import { tx, ty, ts } from '../engine/canvas';

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  theme: Theme,
  x: number, y: number,
  label: string,
  sublabel?: string,
  fontSize?: number,
): void {
  const size = fontSize || 13;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `${ts(cc, size)}px system-ui, sans-serif`;
  ctx.fillStyle = theme.text;
  const lines = label.split('\n');
  const lineH = ts(cc, size + 4);
  const totalH = lines.length * lineH + (sublabel ? lineH : 0);
  const startY = ty(cc, y) - totalH / 2 + lineH / 2;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], tx(cc, x), startY + i * lineH);
  }

  if (sublabel) {
    ctx.font = `${ts(cc, size - 2)}px system-ui, sans-serif`;
    ctx.fillStyle = theme.dim;
    ctx.fillText(sublabel, tx(cc, x), startY + lines.length * lineH);
  }

  ctx.restore();
}
