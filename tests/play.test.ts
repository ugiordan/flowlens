import { describe, it, expect } from 'vitest';
import { PlaybackController } from '../src/modes/play';

describe('PlaybackController', () => {
  const diagram = {
    meta: { title: 'Test' },
    canvas: { width: 1400, height: 900 },
    nodes: {
      a: { x: 0, y: 0, w: 100, h: 50, type: 'box' as const, label: 'A', color: '#58a6ff' },
      b: { x: 200, y: 0, w: 100, h: 50, type: 'box' as const, label: 'B', color: '#58a6ff' },
    },
    flows: {
      f1: {
        label: 'Flow 1',
        steps: [
          { mode: 'arrow' as const, from: 'a', to: 'b', num: 1 },
          { mode: 'lightup' as const, target: 'b', badge: 2 },
        ],
      },
    },
    flowOrder: ['f1'],
    defaultFlow: 'f1',
    mode: 'play' as const,
  };

  it('starts at step 0', () => {
    const pc = new PlaybackController(diagram);
    expect(pc.currentStep).toBe(0);
    expect(pc.currentFlow).toBe('f1');
  });

  it('captures snapshot after step', () => {
    const pc = new PlaybackController(diagram);
    pc.completeStep(0);
    const snap = pc.snapshots.get(0);
    expect(snap).toBeDefined();
    expect(snap!.stepIndex).toBe(0);
  });

  it('restores snapshot', () => {
    const pc = new PlaybackController(diagram);
    pc.completeStep(0);
    pc.completeStep(1);
    expect(pc.currentStep).toBe(2);
    pc.jumpToStep(0);
    expect(pc.currentStep).toBe(1);
  });
});
