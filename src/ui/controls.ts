import type { PlaybackController } from '../modes/play';

export function createControls(
  container: HTMLElement,
  playback: PlaybackController,
): HTMLElement {
  const panel = document.createElement('div');
  panel.id = 'fl-controls';
  panel.style.cssText = `
    position:absolute;bottom:16px;left:50%;transform:translateX(-50%);z-index:50;
    background:rgba(22,27,34,0.85);backdrop-filter:blur(8px);
    border:1px solid #30363d;border-radius:24px;
    padding:8px 16px;display:flex;gap:8px;align-items:center;
    font-family:system-ui;color:#e6edf3;
  `;

  const playBtn = document.createElement('button');
  playBtn.textContent = '▶';
  playBtn.style.cssText = 'background:none;border:none;color:#e6edf3;font-size:18px;cursor:pointer;padding:4px 8px;';
  playBtn.onclick = () => {
    if (playback.playing) {
      playback.pause();
      playBtn.textContent = '▶';
    } else {
      playback.play();
      playBtn.textContent = '⏸';
    }
  };
  panel.appendChild(playBtn);

  const resetBtn = document.createElement('button');
  resetBtn.textContent = '⏮';
  resetBtn.style.cssText = 'background:none;border:none;color:#8b949e;font-size:16px;cursor:pointer;padding:4px 8px;';
  resetBtn.onclick = () => {
    playback.reset();
    playBtn.textContent = '▶';
  };
  panel.appendChild(resetBtn);

  const sep = document.createElement('span');
  sep.style.cssText = 'width:1px;height:20px;background:#30363d;';
  panel.appendChild(sep);

  for (const [label, speed] of [['0.5x', 0.5], ['1x', 1], ['2x', 2]] as const) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = `background:none;border:none;color:${speed === 1 ? '#e6edf3' : '#8b949e'};font-size:12px;cursor:pointer;padding:4px 6px;`;
    btn.onclick = () => {
      playback.setSpeed(speed);
      panel.querySelectorAll('button').forEach(b => {
        if (b.textContent?.endsWith('x')) b.style.color = '#8b949e';
      });
      btn.style.color = '#e6edf3';
    };
    panel.appendChild(btn);
  }

  container.appendChild(panel);
  return panel;
}
