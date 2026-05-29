import type { Theme } from './theme';

export interface CanvasContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  dpr: number;
  logW: number;
  logH: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  panX: number;
  panY: number;
  zoom: number;
}

export function setupCanvas(
  canvas: HTMLCanvasElement,
  logW: number,
  logH: number,
): CanvasContext {
  const ctx = canvas.getContext('2d')!;
  const dpr = window.devicePixelRatio || 1;

  const cc: CanvasContext = {
    canvas,
    ctx,
    dpr,
    logW,
    logH,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    panX: 0,
    panY: 0,
    zoom: 1,
  };

  resize(cc);
  return cc;
}

export function resize(cc: CanvasContext): void {
  const w = cc.canvas.clientWidth;
  const h = cc.canvas.clientHeight;
  cc.canvas.width = w * cc.dpr;
  cc.canvas.height = h * cc.dpr;
  cc.scale = Math.min(w / cc.logW, h / cc.logH) * 0.95 * cc.zoom;
  cc.offsetX = (w - cc.logW * cc.scale) / 2 + cc.panX;
  cc.offsetY = (h - cc.logH * cc.scale) / 2 + cc.panY;
}

export function tx(cc: CanvasContext, x: number): number {
  return (x * cc.scale + cc.offsetX) * cc.dpr;
}

export function ty(cc: CanvasContext, y: number): number {
  return (y * cc.scale + cc.offsetY) * cc.dpr;
}

export function ts(cc: CanvasContext, s: number): number {
  return s * cc.scale * cc.dpr;
}

export function screenToLogical(cc: CanvasContext, sx: number, sy: number): [number, number] {
  const lx = (sx - cc.offsetX) / cc.scale;
  const ly = (sy - cc.offsetY) / cc.scale;
  return [lx, ly];
}
