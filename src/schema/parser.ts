import type { Diagram, NodeDef, NodeType } from './types';

const MAX_NODES = 500;
const MAX_FLOWS = 50;
const MAX_STEPS = 100;
const MAX_STRING = 10000;
const MAX_WAYPOINTS = 200;
const MAX_TOOLTIPS = 50;
const MAX_MUTATIONS = 100;
const MAX_LEGEND = 20;
const DEFAULT_COLOR = '#58a6ff';
const DEFAULT_WIDTH = 1400;
const DEFAULT_HEIGHT = 900;

const SAFE_SCHEMES = ['https:', 'http:'];

const RENDERABLE_TYPES: Set<NodeType> = new Set(['box', 'icon', 'hexagon', 'barrel']);
const GROUP_TYPES: Set<NodeType> = new Set(['container', 'boundary']);

export function parseDiagram(raw: unknown): Diagram {
  const d = raw as Record<string, unknown>;

  if (!d || typeof d !== 'object') throw new Error('Diagram must be an object');
  if (!d.meta || typeof d.meta !== 'object') throw new Error('Diagram requires meta');
  if (!d.nodes || typeof d.nodes !== 'object') throw new Error('Diagram requires nodes');
  if (!d.flows || typeof d.flows !== 'object') throw new Error('Diagram requires flows');

  const meta = d.meta as Diagram['meta'];
  if (!meta.title) throw new Error('meta.title is required');

  const nodesRaw = d.nodes as Record<string, NodeDef>;
  const nodeIds = Object.keys(nodesRaw);
  if (nodeIds.length > MAX_NODES) throw new Error(`Too many nodes: ${nodeIds.length} exceeds ${MAX_NODES}`);

  // Normalize nodes
  const nodes: Record<string, NodeDef> = {};
  const nodeSet = new Set(nodeIds);
  for (const id of nodeIds) {
    const n = nodesRaw[id];
    const type: NodeType = (n.type as NodeType) || 'box';
    if (RENDERABLE_TYPES.has(type) && (n.x === undefined || n.y === undefined)) {
      throw new Error(`Node "${id}" (type=${type}) requires x and y coordinates`);
    }
    if (n.group && !nodeSet.has(n.group)) {
      throw new Error(`Node "${id}" references group "${n.group}" which does not exist`);
    }
    if (n.group) {
      const groupType = (nodesRaw[n.group]?.type as NodeType) || 'box';
      if (!GROUP_TYPES.has(groupType)) {
        throw new Error(`Node "${id}" group "${n.group}" must be container or boundary, got ${groupType}`);
      }
    }
    nodes[id] = {
      ...n,
      type,
      color: n.color || DEFAULT_COLOR,
      w: n.w || (type === 'icon' ? 80 : 140),
      h: n.h || (type === 'icon' ? 80 : 60),
    };
  }

  // Validate flows
  const flowsRaw = d.flows as Record<string, Diagram['flows'][string]>;
  const flowIds = Object.keys(flowsRaw);
  if (flowIds.length > MAX_FLOWS) throw new Error(`Too many flows: ${flowIds.length} exceeds ${MAX_FLOWS}`);

  for (const fid of flowIds) {
    const flow = flowsRaw[fid];
    if (flow.steps.length > MAX_STEPS) throw new Error(`Flow "${fid}" has ${flow.steps.length} steps, max ${MAX_STEPS}`);
    for (const step of flow.steps) {
      if (step.mode === 'arrow') {
        if (!nodeSet.has(step.from)) throw new Error(`Step references nonexistent node "${step.from}"`);
        if (!nodeSet.has(step.to)) throw new Error(`Step references nonexistent node "${step.to}"`);
        if (step.glow && !nodeSet.has(step.glow)) throw new Error(`Step glow references nonexistent node "${step.glow}"`);
        if (step.waypoints && step.waypoints.length > MAX_WAYPOINTS) throw new Error(`Too many waypoints: ${step.waypoints.length}`);
      } else if (step.mode === 'lightup') {
        if (!nodeSet.has(step.target)) throw new Error(`Step references nonexistent node "${step.target}"`);
      }
      if (step.inspector && step.inspector.length > MAX_MUTATIONS) throw new Error(`Too many inspector mutations: ${step.inspector.length}`);
    }
  }

  // flowOrder
  let flowOrder: string[];
  if (d.flowOrder && Array.isArray(d.flowOrder)) {
    const seen = new Set<string>();
    for (const fid of d.flowOrder as string[]) {
      if (!flowsRaw[fid]) throw new Error(`flowOrder references nonexistent flow "${fid}"`);
      if (seen.has(fid)) throw new Error(`flowOrder contains duplicate "${fid}"`);
      seen.add(fid);
    }
    flowOrder = d.flowOrder as string[];
  } else {
    flowOrder = [...flowIds].sort();
  }

  // defaultFlow
  const defaultFlow = (d.defaultFlow as string) || flowOrder[0];
  if (defaultFlow && !flowsRaw[defaultFlow]) throw new Error(`defaultFlow "${defaultFlow}" does not exist`);

  // Tooltips validation
  if (d.tooltips) {
    const tooltips = d.tooltips as Record<string, any>;
    if (Object.keys(tooltips).length > MAX_TOOLTIPS) throw new Error(`Too many tooltips: max ${MAX_TOOLTIPS}`);
    for (const [tid, tip] of Object.entries(tooltips)) {
      if (tip.links) {
        for (const link of tip.links) {
          validateUrl(link.url);
        }
      }
    }
  }

  // Legend
  if (d.legend && Array.isArray(d.legend) && d.legend.length > MAX_LEGEND) {
    throw new Error(`Too many legend entries: max ${MAX_LEGEND}`);
  }

  return {
    meta,
    canvas: (d.canvas as Diagram['canvas']) || { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT },
    nodes,
    flows: flowsRaw,
    tooltips: d.tooltips as Diagram['tooltips'],
    inspector: d.inspector as Diagram['inspector'],
    legend: d.legend as Diagram['legend'],
    flowOrder,
    defaultFlow,
    mode: (d.mode as 'play' | 'live') || 'play',
  };
}

function validateUrl(url: string): void {
  try {
    const parsed = new URL(url);
    if (!SAFE_SCHEMES.includes(parsed.protocol)) {
      throw new Error(`URL scheme "${parsed.protocol}" not allowed. Only https: and http: are accepted`);
    }
  } catch (e) {
    if (e instanceof Error && e.message.includes('scheme')) throw e;
    throw new Error(`Invalid URL: "${url}"`);
  }
}
