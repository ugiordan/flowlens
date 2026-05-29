import type { CanvasContext } from '../engine/canvas';
import type { Theme } from '../engine/theme';
import type { LegendEntry } from '../schema/types';

export function drawLegend(
  ctx: CanvasRenderingContext2D,
  cc: CanvasContext,
  theme: Theme,
  entries: LegendEntry[],
): void {
  if (!entries || entries.length === 0) return;

  const padding = 10;
  const itemH = 18;
  const totalH = entries.length * itemH + padding * 2;
  const x = 16 * cc.dpr;
  const y = cc.canvas.height - (totalH + 16) * cc.dpr;

  ctx.save();
  ctx.fillStyle = theme.surface + '90';
  ctx.beginPath();
  ctx.roundRect(x, y, 200 * cc.dpr, totalH * cc.dpr, 8 * cc.dpr);
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = cc.dpr;
  ctx.stroke();

  entries.forEach((entry, i) => {
    const ey = y + (padding + i * itemH + 10) * cc.dpr;
    ctx.fillStyle = entry.color;
    ctx.fillRect(x + 12 * cc.dpr, ey - 5 * cc.dpr, 14 * cc.dpr, 10 * cc.dpr);
    ctx.fillStyle = theme.text;
    ctx.font = `${11 * cc.dpr}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(entry.label, x + 34 * cc.dpr, ey);
  });

  ctx.restore();
}
