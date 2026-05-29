import type { CanvasContext } from './canvas';
import type { Theme } from './theme';
import type { Diagram, ResolvedNode } from '../schema/types';
import { drawNode } from '../nodes/shapes';
import { drawGroup } from '../nodes/groups';
import { edgePoint, edgeMidpoint } from '../edges/routing';
import { drawArrow } from '../edges/arrows';
import { drawBadge } from '../edges/badges';
import type { DotState } from '../animation/dot';
import { drawDot } from '../animation/dot';
import { drawLegend } from '../ui/legend';

export interface RenderState {
  cc: CanvasContext;
  theme: Theme;
  diagram: Diagram;
  animationId: number | null;
  activeNodes: Set<string>;
  glowAlpha: Map<string, number>;
  persistedEdges: Map<string, { from: string; to: string; num?: number }>;
  activeDots: DotState[];
}

export function createRenderState(
  cc: CanvasContext,
  theme: Theme,
  diagram: Diagram,
): RenderState {
  return {
    cc,
    theme,
    diagram,
    animationId: null,
    activeNodes: new Set(),
    glowAlpha: new Map(),
    persistedEdges: new Map(),
    activeDots: [],
  };
}

export function startRenderLoop(state: RenderState): void {
  function frame() {
    render(state);
    state.animationId = requestAnimationFrame(frame);
  }
  state.animationId = requestAnimationFrame(frame);
}

export function stopRenderLoop(state: RenderState): void {
  if (state.animationId !== null) {
    cancelAnimationFrame(state.animationId);
    state.animationId = null;
  }
}

function render(state: RenderState): void {
  const { cc, theme } = state;
  const { ctx } = cc;
  const w = cc.canvas.width;
  const h = cc.canvas.height;

  // Layer 1: Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  const nodes = state.diagram.nodes;

  // Layer 2: Groups
  for (const [id, node] of Object.entries(nodes)) {
    if (node.type !== 'container' && node.type !== 'boundary') continue;
    const children = Object.values(nodes).filter(n => n.group === id);
    const isGlowing = state.activeNodes.has(id);
    drawGroup(ctx, cc, theme, node, children, isGlowing);
  }

  // Layer 3: Persisted edges
  for (const [key, edge] of state.persistedEdges) {
    const fromNode = nodes[edge.from];
    const toNode = nodes[edge.to];
    if (!fromNode || !toNode) continue;
    const fp = edgePoint(fromNode, { x: toNode.x!, y: toNode.y! });
    const tp = edgePoint(toNode, { x: fromNode.x!, y: fromNode.y! });
    drawArrow(ctx, cc, fp, tp, theme.dim);
    if (edge.num !== undefined) {
      const mid = edgeMidpoint(fp, tp);
      drawBadge(ctx, cc, theme, mid, edge.num, fromNode.color || '#58a6ff');
    }
  }

  // Layer 4: Nodes
  for (const [id, node] of Object.entries(nodes)) {
    if (node.type === 'container' || node.type === 'boundary') continue;
    const isActive = state.activeNodes.has(id);
    const alpha = state.glowAlpha.get(id) || 0;
    drawNode(ctx, cc, theme, id, node, isActive, alpha);
  }

  // Layer 5: Animation
  for (const dot of state.activeDots) {
    drawDot(ctx, cc, dot);
  }

  // Layer 6: Overlays
  if (state.diagram.legend) {
    drawLegend(ctx, cc, theme, state.diagram.legend);
  }
}
