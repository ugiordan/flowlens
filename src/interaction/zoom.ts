import type { CanvasContext } from '../engine/canvas';
import { resize } from '../engine/canvas';

export function setupZoomPan(cc: CanvasContext): void {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  cc.canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    cc.zoom = Math.max(0.2, Math.min(4, cc.zoom * delta));
    resize(cc);
  }, { passive: false });

  cc.canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  cc.canvas.addEventListener('mousemove', (e) => {
    if (dragging) {
      cc.panX += e.clientX - lastX;
      cc.panY += e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      resize(cc);
    }
  });

  cc.canvas.addEventListener('mouseup', () => { dragging = false; });
  cc.canvas.addEventListener('mouseleave', () => { dragging = false; });
}
