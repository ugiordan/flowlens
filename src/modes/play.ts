import type { Diagram, Step, ArrowStep, LightupStep, InspectorState, InspectorMutation } from '../schema/types';
import type { RenderState } from '../engine/renderer';
import type { DotState } from '../animation/dot';
import { edgePoint } from '../edges/routing';
import { buildPath, totalLength } from '../animation/interpolation';

export interface Snapshot {
  stepIndex: number;
  flowId: string;
  persistedEdges: Map<string, { from: string; to: string; num?: number }>;
  activeNodes: Set<string>;
  glowAlpha: Map<string, number>;
  inspector: InspectorState | undefined;
}

export class PlaybackController {
  diagram: Diagram;
  currentFlow: string;
  currentStep = 0;
  playing = false;
  speed = 1;
  looping = false;
  snapshots = new Map<number, Snapshot>();

  private renderState: RenderState | null = null;
  private stepTimer: number | null = null;

  constructor(diagram: Diagram) {
    this.diagram = diagram;
    this.currentFlow = diagram.defaultFlow || diagram.flowOrder?.[0] || Object.keys(diagram.flows)[0];
  }

  bind(state: RenderState): void {
    this.renderState = state;
  }

  get flow() {
    return this.diagram.flows[this.currentFlow];
  }

  get steps(): Step[] {
    return this.flow?.steps || [];
  }

  get isComplete(): boolean {
    return this.currentStep >= this.steps.length;
  }

  play(): void {
    if (this.playing) return;
    this.playing = true;
    this.executeCurrentStep();
  }

  pause(): void {
    this.playing = false;
    if (this.stepTimer) {
      clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  reset(): void {
    this.pause();
    this.currentStep = 0;
    this.snapshots.clear();
    if (this.renderState) {
      this.renderState.persistedEdges.clear();
      this.renderState.activeNodes.clear();
      this.renderState.glowAlpha.clear();
      this.renderState.activeDots = [];
    }
  }

  setFlow(flowId: string): void {
    this.reset();
    this.currentFlow = flowId;
  }

  setSpeed(s: number): void {
    this.speed = s;
  }

  completeStep(stepIdx: number): void {
    const step = this.steps[stepIdx];
    if (!step) return;

    if (this.renderState) {
      if (step.mode === 'arrow') {
        const key = `${step.from}-${step.to}-${stepIdx}`;
        this.renderState.persistedEdges.set(key, { from: step.from, to: step.to, num: step.num });
        this.renderState.activeNodes.add(step.to);
        this.renderState.glowAlpha.set(step.to, 0.4);
      } else if (step.mode === 'lightup') {
        this.renderState.activeNodes.add(step.target);
        this.renderState.glowAlpha.set(step.target, 0.4);
      }
    }

    this.snapshots.set(stepIdx, {
      stepIndex: stepIdx,
      flowId: this.currentFlow,
      persistedEdges: this.renderState ? new Map(this.renderState.persistedEdges) : new Map(),
      activeNodes: this.renderState ? new Set(this.renderState.activeNodes) : new Set(),
      glowAlpha: this.renderState ? new Map(this.renderState.glowAlpha) : new Map(),
      inspector: undefined,
    });

    this.currentStep = stepIdx + 1;
  }

  jumpToStep(targetIdx: number): void {
    const snap = this.snapshots.get(targetIdx);
    if (!snap) return;

    if (this.renderState) {
      this.renderState.persistedEdges = new Map(snap.persistedEdges);
      this.renderState.activeNodes = new Set(snap.activeNodes);
      this.renderState.glowAlpha = new Map(snap.glowAlpha);
      this.renderState.activeDots = [];
    }

    this.currentStep = targetIdx + 1;
  }

  private executeCurrentStep(): void {
    if (!this.playing || !this.renderState) return;

    if (this.isComplete) {
      if (this.looping) {
        this.advanceToNextFlow();
      } else {
        this.playing = false;
      }
      return;
    }

    const step = this.steps[this.currentStep];
    const stepIdx = this.currentStep;

    if (step.mode === 'arrow') {
      this.executeArrowStep(step, stepIdx);
    } else if (step.mode === 'lightup') {
      this.executeLightupStep(step, stepIdx);
    }
  }

  private executeArrowStep(step: ArrowStep, stepIdx: number): void {
    if (!this.renderState) return;

    const fromNode = this.diagram.nodes[step.from];
    const toNode = this.diagram.nodes[step.to];
    const fp = edgePoint(fromNode, { x: toNode.x!, y: toNode.y! }, step, true);
    const tp = edgePoint(toNode, { x: fromNode.x!, y: fromNode.y! }, step, false);
    const segments = buildPath(fp, tp, step.waypoints);
    const durationMs = (2000 / this.speed);

    const dot: DotState = {
      segments,
      t: 0,
      color: fromNode.color || '#58a6ff',
      active: true,
    };
    this.renderState.activeDots.push(dot);

    const startTime = performance.now();
    const animate = () => {
      if (!this.playing) return;
      const elapsed = performance.now() - startTime;
      dot.t = Math.min(elapsed / durationMs, 1);

      if (dot.t >= 1) {
        dot.active = false;
        this.renderState!.activeDots = this.renderState!.activeDots.filter(d => d !== dot);
        this.completeStep(stepIdx);
        this.stepTimer = window.setTimeout(() => this.executeCurrentStep(), 300 / this.speed);
      } else {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }

  private executeLightupStep(step: LightupStep, stepIdx: number): void {
    this.completeStep(stepIdx);
    this.stepTimer = window.setTimeout(() => this.executeCurrentStep(), 800 / this.speed);
  }

  private advanceToNextFlow(): void {
    const order = this.diagram.flowOrder || Object.keys(this.diagram.flows).sort();
    const idx = order.indexOf(this.currentFlow);
    const nextIdx = (idx + 1) % order.length;
    this.setFlow(order[nextIdx]);
    this.play();
  }
}
