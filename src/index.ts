import type { Diagram } from './schema/types';

export { type Diagram, type NodeDef, type FlowDef, type Step } from './schema/types';

export class FlowLens {
  constructor(_canvas: HTMLCanvasElement, _diagram: Diagram) {
    // stub
  }
  play(): void { /* stub */ }
  pause(): void { /* stub */ }
  reset(): void { /* stub */ }
  destroy(): void { /* stub */ }
}
