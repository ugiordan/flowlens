import { parseDiagram } from './schema/parser';
import { setupCanvas, resize } from './engine/canvas';
import { darkTheme, lightTheme } from './engine/theme';
import { createRenderState, startRenderLoop, stopRenderLoop } from './engine/renderer';
import { PlaybackController } from './modes/play';
import { setupZoomPan } from './interaction/zoom';
import { hitTestNode } from './interaction/hitTest';
import { setupKeyboard } from './interaction/keyboard';
import { showTooltip, hideTooltip } from './interaction/tooltip';
import { createControls } from './ui/controls';
import { createStepsPanel, updateStepsList } from './ui/steps';
import { createInspectorPanel } from './ui/inspector';
import type { Diagram } from './schema/types';
import type { RenderState } from './engine/renderer';

export { type Diagram, type NodeDef, type FlowDef, type Step } from './schema/types';

export class FlowLens {
  private state: RenderState;
  private playback: PlaybackController;
  private dark = true;
  private removeKeyboard?: () => void;
  onNodeClick?: (id: string, tooltip?: any) => void;

  constructor(canvas: HTMLCanvasElement, raw: unknown) {
    const diagram = parseDiagram(raw);
    const cc = setupCanvas(canvas, diagram.canvas!.width, diagram.canvas!.height);
    this.state = createRenderState(cc, darkTheme, diagram);
    this.playback = new PlaybackController(diagram);
    this.playback.bind(this.state);

    window.addEventListener('resize', () => resize(this.state.cc));
    startRenderLoop(this.state);

    setupZoomPan(this.state.cc);

    const wrapper = canvas.parentElement || document.body;
    wrapper.style.position = 'relative';

    createControls(wrapper, this.playback);
    const stepsPanel = createStepsPanel(wrapper, this.playback);
    createInspectorPanel(wrapper);

    this.state.cc.canvas.addEventListener('click', (e) => {
      const nodeId = hitTestNode(this.state.cc, diagram, e.clientX, e.clientY);
      if (nodeId) {
        this.onNodeClick?.(nodeId, diagram.tooltips?.[nodeId]);
      }
    });

    this.onNodeClick = (id, tooltip) => {
      if (tooltip) {
        const rect = canvas.getBoundingClientRect();
        showTooltip(wrapper, tooltip, rect.left + rect.width / 2, rect.top + 100, () => {});
      }
    };

    this.removeKeyboard = setupKeyboard({
      onPlayPause: () => this.playback.playing ? this.pause() : this.play(),
      onReset: () => this.reset(),
      onTheme: () => this.toggleTheme(),
      onToggleMode: () => {},
      onTogglePanels: () => {},
      onSpeed: (s) => this.playback.setSpeed(s),
    });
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
    this.removeKeyboard?.();
  }
}
