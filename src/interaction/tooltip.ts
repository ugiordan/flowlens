import type { TooltipDef } from '../schema/types';

const SAFE_SCHEMES = ['https:', 'http:'];

export function showTooltip(
  container: HTMLElement,
  tooltip: TooltipDef,
  screenX: number,
  screenY: number,
  onClose: () => void,
): HTMLElement {
  hideTooltip(container);

  const card = document.createElement('div');
  card.id = 'fl-tooltip';
  card.style.cssText = `
    position:absolute;z-index:100;
    background:rgba(22,27,34,0.95);backdrop-filter:blur(8px);
    border:1px solid #30363d;border-radius:12px;
    padding:16px;max-width:320px;color:#e6edf3;font-family:system-ui;
    box-shadow:0 8px 24px rgba(0,0,0,0.4);
  `;

  const x = Math.min(screenX + 12, window.innerWidth - 340);
  const y = Math.min(screenY + 12, window.innerHeight - 300);
  card.style.left = `${x}px`;
  card.style.top = `${y}px`;

  const close = document.createElement('button');
  close.textContent = '✕';
  close.style.cssText = 'position:absolute;top:8px;right:8px;background:none;border:none;color:#8b949e;font-size:16px;cursor:pointer;';
  close.onclick = () => { hideTooltip(container); onClose(); };
  card.appendChild(close);

  if (tooltip.title) {
    const h = document.createElement('h3');
    h.textContent = tooltip.title;
    h.style.cssText = 'margin:0 0 8px;font-size:15px;';
    card.appendChild(h);
  }

  if (tooltip.description) {
    const p = document.createElement('p');
    p.textContent = tooltip.description;
    p.style.cssText = 'margin:0 0 10px;font-size:13px;color:#8b949e;';
    card.appendChild(p);
  }

  if (tooltip.details) {
    const table = document.createElement('table');
    table.style.cssText = 'width:100%;font-size:12px;border-collapse:collapse;';
    for (const [key, val] of Object.entries(tooltip.details)) {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      td1.textContent = key;
      td1.style.cssText = 'padding:3px 8px 3px 0;color:#8b949e;';
      const td2 = document.createElement('td');
      td2.textContent = val;
      td2.style.cssText = 'padding:3px 0;';
      tr.appendChild(td1);
      tr.appendChild(td2);
      table.appendChild(tr);
    }
    card.appendChild(table);
  }

  if (tooltip.links) {
    for (const link of tooltip.links) {
      try {
        const url = new URL(link.url);
        if (!SAFE_SCHEMES.includes(url.protocol)) continue;
      } catch { continue; }

      const a = document.createElement('a');
      a.textContent = link.label;
      a.href = link.url;
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      a.style.cssText = 'display:inline-block;margin-top:8px;color:#58a6ff;font-size:12px;text-decoration:none;';
      card.appendChild(a);
    }
  }

  container.appendChild(card);
  return card;
}

export function hideTooltip(container: HTMLElement): void {
  const existing = container.querySelector('#fl-tooltip');
  if (existing) existing.remove();
}
