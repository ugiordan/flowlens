import { parseDiagram } from './schema/parser';
import { setupCanvas, resize } from './engine/canvas';
import { darkTheme, lightTheme } from './engine/theme';
import { createRenderState, startRenderLoop, stopRenderLoop } from './engine/renderer';
import type { Diagram } from './schema/types';
import type { RenderState } from './engine/renderer';

export { type Diagram, type NodeDef, type FlowDef, type Step } from './schema/types';

export class FlowLens {
  private state: RenderState;
  private dark = true;

  constructor(canvas: HTMLCanvasElement, raw: unknown) {
    const diagram = parseDiagram(raw);
    const cc = setupCanvas(canvas, diagram.canvas!.width, diagram.canvas!.height);
    this.state = createRenderState(cc, darkTheme, diagram);

    window.addEventListener('resize', () => {
      resize(this.state.cc);
    });

    startRenderLoop(this.state);
  }

  play(): void { /* Phase: playback controller */ }
  pause(): void { /* Phase: playback controller */ }
  reset(): void { /* Phase: playback controller */ }

  toggleTheme(): void {
    this.dark = !this.dark;
    this.state.theme = this.dark ? darkTheme : lightTheme;
  }

  destroy(): void {
    stopRenderLoop(this.state);
  }
}
