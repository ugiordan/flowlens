// -- Diagram top-level --
export interface Diagram {
  meta: DiagramMeta;
  canvas?: { width: number; height: number };
  nodes: Record<string, NodeDef>;
  flows: Record<string, FlowDef>;
  tooltips?: Record<string, TooltipDef>;
  inspector?: InspectorState;
  legend?: LegendEntry[];
  flowOrder?: string[];
  defaultFlow?: string;
  mode?: 'play' | 'live';
}

export interface DiagramMeta {
  title: string;
  subtitle?: string;
  repo?: string;
  version?: string;
}

// -- Nodes --
export type NodeType = 'box' | 'icon' | 'hexagon' | 'barrel' | 'container' | 'boundary';

export interface NodeDef {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  type?: NodeType;
  label: string;
  sublabel?: string;
  color?: string;
  group?: string;
  icon?: string;
}

// -- Flows --
export interface FlowDef {
  label: string;
  steps: Step[];
}

export type Step = ArrowStep | LightupStep;

export interface ArrowStep {
  mode: 'arrow';
  from: string;
  to: string;
  label?: string;
  num?: number;
  glow?: string;
  fromLeft?: boolean;
  fromRight?: boolean;
  fromTop?: boolean;
  fromBottom?: boolean;
  toLeft?: boolean;
  toRight?: boolean;
  toTop?: boolean;
  toBottom?: boolean;
  fromXOff?: number;
  toXOff?: number;
  yOff?: number;
  waypoints?: [number, number][];
  inspector?: InspectorMutation[];
}

export interface LightupStep {
  mode: 'lightup';
  target: string;
  badge?: number;
  errColor?: string;
  inspector?: InspectorMutation[];
}

// -- Inspector --
export interface InspectorState {
  phase?: string;
  headers: InspectorLine[];
  body: InspectorLine[];
}

export type LineStyle = 'keep' | 'highlight' | 'add' | 'del' | 'err';

export type InspectorMutation =
  | { action: 'style'; id: string; style: LineStyle }
  | { action: 'add'; value: string; style: LineStyle; id?: string }
  | { action: 'remove'; id: string }
  | { action: 'replaceHeaders'; lines: InspectorLine[] }
  | { action: 'replaceBody'; lines: InspectorLine[] };

export interface InspectorLine {
  id: string;
  value: string;
  style: LineStyle;
}

// -- Tooltips --
export interface TooltipDef {
  title?: string;
  description?: string;
  details?: Record<string, string>;
  links?: TooltipLink[];
}

export interface TooltipLink {
  label: string;
  url: string;
}

// -- Legend --
export interface LegendEntry {
  label: string;
  color: string;
}

// -- Resolved runtime state (after parsing) --
export interface ResolvedNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: NodeType;
  label: string;
  sublabel?: string;
  color: string;
  group?: string;
}
