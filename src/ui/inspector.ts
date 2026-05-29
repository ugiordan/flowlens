import type { InspectorState, InspectorLine, InspectorMutation, LineStyle } from '../schema/types';

export function createInspectorPanel(
  container: HTMLElement,
): HTMLElement {
  const panel = document.createElement('div');
  panel.id = 'fl-inspector';
  panel.style.cssText = `
    position:absolute;bottom:60px;right:16px;z-index:50;
    background:rgba(22,27,34,0.85);backdrop-filter:blur(8px);
    border:1px solid #30363d;border-radius:12px;
    padding:12px 16px;min-width:280px;max-height:300px;overflow-y:auto;
    font-family:'SF Mono',Menlo,monospace;font-size:12px;color:#e6edf3;
    display:none;
  `;

  container.appendChild(panel);
  return panel;
}

export function updateInspector(
  panel: HTMLElement,
  state: InspectorState | undefined,
): void {
  if (!state) {
    panel.style.display = 'none';
    return;
  }

  panel.style.display = 'block';
  panel.textContent = '';

  if (state.phase) {
    const phase = document.createElement('div');
    phase.textContent = state.phase;
    phase.style.cssText = 'font-weight:600;margin-bottom:8px;color:#58a6ff;font-family:system-ui;';
    panel.appendChild(phase);
  }

  const styleColors: Record<LineStyle, string> = {
    keep: '#e6edf3',
    highlight: '#f0c674',
    add: '#3fb950',
    del: '#f85149',
    err: '#f85149',
  };

  for (const line of [...state.headers, ...state.body]) {
    const row = document.createElement('div');
    row.textContent = line.value;
    row.style.cssText = `padding:1px 0;color:${styleColors[line.style] || '#e6edf3'};${line.style === 'del' ? 'text-decoration:line-through;opacity:0.5;' : ''}`;
    panel.appendChild(row);
  }
}

export function applyMutations(
  state: InspectorState,
  mutations: InspectorMutation[],
): InspectorState {
  const result: InspectorState = {
    phase: state.phase,
    headers: state.headers.map(l => ({ ...l })),
    body: state.body.map(l => ({ ...l })),
  };

  for (const m of mutations) {
    switch (m.action) {
      case 'style': {
        const line = [...result.headers, ...result.body].find(l => l.id === m.id);
        if (line) line.style = m.style;
        break;
      }
      case 'add': {
        const newLine: InspectorLine = { id: m.id || `auto-${Date.now()}`, value: m.value, style: m.style };
        result.body.push(newLine);
        break;
      }
      case 'remove': {
        result.headers = result.headers.filter(l => l.id !== m.id);
        result.body = result.body.filter(l => l.id !== m.id);
        break;
      }
      case 'replaceHeaders':
        result.headers = m.lines.map(l => ({ ...l }));
        break;
      case 'replaceBody':
        result.body = m.lines.map(l => ({ ...l }));
        break;
    }
  }

  return result;
}
