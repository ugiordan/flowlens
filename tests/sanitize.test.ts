import { describe, it, expect } from 'vitest';
import { parseDiagram } from '../src/schema/parser';

describe('XSS prevention', () => {
  const base = {
    meta: { title: 'Test' },
    nodes: { a: { x: 0, y: 0, label: 'A' } },
    flows: { f1: { label: 'F', steps: [] } },
  };

  it('rejects javascript: URLs in tooltip links', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'X', url: 'javascript:alert(1)' }] } } };
    expect(() => parseDiagram(d)).toThrow('scheme');
  });

  it('rejects data: URLs in tooltip links', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'X', url: 'data:text/html,<script>alert(1)</script>' }] } } };
    expect(() => parseDiagram(d)).toThrow('scheme');
  });

  it('rejects vbscript: URLs', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'X', url: 'vbscript:MsgBox' }] } } };
    expect(() => parseDiagram(d)).toThrow('scheme');
  });

  it('rejects blob: URLs', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'X', url: 'blob:http://evil.com/abc' }] } } };
    expect(() => parseDiagram(d)).toThrow('scheme');
  });

  it('accepts https: URLs', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'Docs', url: 'https://example.com' }] } } };
    expect(() => parseDiagram(d)).not.toThrow();
  });

  it('accepts http: URLs', () => {
    const d = { ...base, tooltips: { a: { links: [{ label: 'Docs', url: 'http://example.com' }] } } };
    expect(() => parseDiagram(d)).not.toThrow();
  });

  it('rejects node count exceeding limit', () => {
    const nodes: Record<string, any> = {};
    for (let i = 0; i < 501; i++) nodes[`n${i}`] = { x: i, y: 0, label: `N${i}` };
    expect(() => parseDiagram({ ...base, nodes })).toThrow('500');
  });

  it('rejects flow count exceeding limit', () => {
    const flows: Record<string, any> = {};
    for (let i = 0; i < 51; i++) flows[`f${i}`] = { label: `F${i}`, steps: [] };
    expect(() => parseDiagram({ ...base, flows })).toThrow('50');
  });
});
