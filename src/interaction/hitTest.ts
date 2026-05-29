import type { Diagram } from '../schema/types';
import type { CanvasContext } from '../engine/canvas';
import { screenToLogical } from '../engine/canvas';

export function hitTestNode(
  cc: CanvasContext,
  diagram: Diagram,
  screenX: number,
  screenY: number,
): string | null {
  const [lx, ly] = screenToLogical(cc, screenX, screenY);

  for (const [id, node] of Object.entries(diagram.nodes)) {
    if (node.type === 'container' || node.type === 'boundary') continue;
    if (node.x === undefined || node.y === undefined) continue;
    const hw = (node.w || 140) / 2;
    const hh = (node.h || 60) / 2;
    if (lx >= node.x - hw && lx <= node.x + hw && ly >= node.y - hh && ly <= node.y + hh) {
      return id;
    }
  }
  return null;
}
