export type Point = { x: number; y: number };

export function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function quadraticControl(from: Point, to: Point): Point {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const offset = Math.min(42, len * 0.28);
  return {
    x: mx - (dy / len) * offset,
    y: my + (dx / len) * offset,
  };
}

export function quadraticPoint(p0: Point, p1: Point, p2: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export function estimateQuadraticLength(p0: Point, p1: Point, p2: Point, samples = 18): number {
  let length = 0;
  let prev = p0;
  for (let i = 1; i <= samples; i += 1) {
    const next = quadraticPoint(p0, p1, p2, i / samples);
    length += distance(prev, next);
    prev = next;
  }
  return length;
}

export function walkDurationMs(from: Point, to: Point, speed = 70): number {
  const control = quadraticControl(from, to);
  const length = estimateQuadraticLength(from, control, to);
  return Math.max(700, Math.round((length / speed) * 1000));
}

export function coverScale(screenW: number, screenH: number, layoutW = 393, layoutH = 852): number {
  return Math.max(screenW / layoutW, screenH / layoutH);
}

export function clampCamera(
  translateX: number,
  translateY: number,
  zoom: number,
  screenW: number,
  screenH: number,
  layoutW = 393,
  layoutH = 852,
): Point {
  const scale = coverScale(screenW, screenH, layoutW, layoutH) * zoom;
  const mapW = layoutW * scale;
  const mapH = layoutH * scale;
  const maxX = Math.max(0, (mapW - screenW) / 2);
  const maxY = Math.max(0, (mapH - screenH) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, translateX)),
    y: Math.min(maxY, Math.max(-maxY, translateY)),
  };
}
