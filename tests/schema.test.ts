import { describe, it, expect } from 'vitest';
import { parseDiagram } from '../src/schema/parser';

describe('parseDiagram', () => {
  const minimal = {
    meta: { title: 'Test' },
    nodes: { a: { x: 0, y: 0, label: 'A' }, b: { x: 100, y: 0, label: 'B' } },
    flows: { f1: { label: 'Flow 1', steps: [{ mode: 'arrow', from: 'a', to: 'b' }] } },
  };

  it('parses a minimal valid diagram', () => {
    const result = parseDiagram(minimal);
    expect(result.meta.title).toBe('Test');
    expect(Object.keys(result.nodes)).toHaveLength(2);
  });

  it('rejects missing meta', () => {
    expect(() => parseDiagram({ nodes: {}, flows: {} } as any)).toThrow('meta');
  });

  it('rejects missing nodes', () => {
    expect(() => parseDiagram({ meta: { title: 'T' }, flows: {} } as any)).toThrow('nodes');
  });

  it('defaults canvas to 1400x900', () => {
    const result = parseDiagram(minimal);
    expect(result.canvas).toEqual({ width: 1400, height: 900 });
  });

  it('sorts flows alphabetically when flowOrder is missing', () => {
    const d = {
      ...minimal,
      flows: {
        zz: { label: 'Z', steps: [] },
        aa: { label: 'A', steps: [] },
        mm: { label: 'M', steps: [] },
      },
    };
    const result = parseDiagram(d);
    expect(result.flowOrder).toEqual(['aa', 'mm', 'zz']);
  });

  it('rejects node count exceeding 500', () => {
    const nodes: Record<string, any> = {};
    for (let i = 0; i < 501; i++) nodes[`n${i}`] = { x: 0, y: 0, label: `N${i}` };
    expect(() => parseDiagram({ ...minimal, nodes })).toThrow('500');
  });

  it('rejects step referencing nonexistent node', () => {
    const d = {
      ...minimal,
      flows: { f1: { label: 'F', steps: [{ mode: 'arrow', from: 'a', to: 'missing' }] } },
    };
    expect(() => parseDiagram(d as any)).toThrow('missing');
  });

  it('rejects javascript: URLs in tooltip links', () => {
    const d = {
      ...minimal,
      tooltips: { a: { links: [{ label: 'X', url: 'javascript:alert(1)' }] } },
    };
    expect(() => parseDiagram(d as any)).toThrow('scheme');
  });

  it('allows https: URLs in tooltip links', () => {
    const d = {
      ...minimal,
      tooltips: { a: { links: [{ label: 'Docs', url: 'https://example.com' }] } },
    };
    expect(() => parseDiagram(d as any)).not.toThrow();
  });

  it('rejects duplicate flowOrder entries', () => {
    const d = { ...minimal, flowOrder: ['f1', 'f1'] };
    expect(() => parseDiagram(d as any)).toThrow('duplicate');
  });

  it('defaults node type to box', () => {
    const result = parseDiagram(minimal);
    expect(result.nodes.a.type).toBe('box');
  });

  it('defaults node color to #58a6ff', () => {
    const result = parseDiagram(minimal);
    expect(result.nodes.a.color).toBe('#58a6ff');
  });
});
