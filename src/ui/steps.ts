import type { PlaybackController } from '../modes/play';

export function createStepsPanel(
  container: HTMLElement,
  playback: PlaybackController,
): HTMLElement {
  const panel = document.createElement('div');
  panel.id = 'fl-steps';
  panel.style.cssText = `
    position:absolute;top:16px;right:16px;z-index:50;
    background:rgba(22,27,34,0.85);backdrop-filter:blur(8px);
    border:1px solid #30363d;border-radius:12px;
    padding:12px 16px;min-width:200px;max-height:400px;overflow-y:auto;
    font-family:system-ui;color:#e6edf3;font-size:13px;
  `;

  const title = document.createElement('div');
  title.textContent = playback.flow?.label || 'Steps';
  title.style.cssText = 'font-weight:600;margin-bottom:8px;font-size:14px;';
  panel.appendChild(title);

  const list = document.createElement('div');
  list.id = 'fl-steps-list';
  panel.appendChild(list);

  updateStepsList(list, playback);

  container.appendChild(panel);
  return panel;
}

export function updateStepsList(
  list: HTMLElement,
  playback: PlaybackController,
): void {
  list.innerHTML = '';
  const steps = playback.steps;
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const row = document.createElement('div');
    row.style.cssText = `
      padding:4px 8px;margin:2px 0;border-radius:6px;cursor:pointer;
      display:flex;align-items:center;gap:8px;
    `;

    const marker = document.createElement('span');
    if (i < playback.currentStep) {
      marker.textContent = '✓';
      marker.style.color = '#3fb950';
    } else if (i === playback.currentStep) {
      marker.textContent = '●';
      marker.style.color = '#58a6ff';
    } else {
      marker.textContent = '○';
      marker.style.color = '#8b949e';
    }
    marker.style.cssText += 'font-size:12px;width:16px;text-align:center;';
    row.appendChild(marker);

    const label = document.createElement('span');
    if (step.mode === 'arrow') {
      label.textContent = `${step.num ? step.num + '. ' : ''}${step.from} → ${step.to}${step.label ? ` (${step.label})` : ''}`;
    } else {
      label.textContent = `${step.badge ? step.badge + '. ' : ''}✨ ${step.target}`;
    }
    label.style.cssText = `font-size:12px;color:${i <= playback.currentStep ? '#e6edf3' : '#8b949e'};`;
    row.appendChild(label);

    row.onclick = () => {
      if (playback.snapshots.has(i)) {
        playback.jumpToStep(i);
        updateStepsList(list, playback);
      }
    };

    if (i === playback.currentStep) {
      row.style.background = 'rgba(88,166,255,0.1)';
    }

    list.appendChild(row);
  }
}
