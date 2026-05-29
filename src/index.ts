import { parseDiagram } from './schema/parser';
import { setupCanvas, resize } from './engine/canvas';
import { darkTheme, lightTheme } from './engine/theme';
import { createRenderState, startRenderLoop, stopRenderLoop } from './engine/renderer';
import { PlaybackController } from './modes/play';
import type { Diagram } from './schema/types';
import type { RenderState } from './engine/renderer';

export { type Diagram, type NodeDef, type FlowDef, type Step } from './schema/types';

export class FlowLens {
  private state: RenderState;
  private playback: PlaybackController;
  private dark = true;

  constructor(canvas: HTMLCanvasElement, raw: unknown) {
    const diagram = parseDiagram(raw);
    const cc = setupCanvas(canvas, diagram.canvas!.width, diagram.canvas!.height);
    this.state = createRenderState(cc, darkTheme, diagram);
    this.playback = new PlaybackController(diagram);
    this.playback.bind(this.state);

    window.addEventListener('resize', () => resize(this.state.cc));
    startRenderLoop(this.state);
  }

  play(): void { this.playback.play(); }
  pause(): void { this.playback.pause(); }
  reset(): void { this.playback.reset(); }

  toggleTheme(): void {
    this.dark = !this.dark;
    this.state.theme = this.dark ? darkTheme : lightTheme;
  }

  destroy(): void {
    stopRenderLoop(this.state);
  }
}
