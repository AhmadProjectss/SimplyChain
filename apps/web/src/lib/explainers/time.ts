/** Timing helpers. Every scene is a pure function of time, so it can be paused, replayed or jumped to. */

export type Point = [x: number, y: number, z: number];

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, v: number) => a + (b - a) * v;

/** 0 before `start`, 1 after `end`, and a smooth ramp in between. */
export function ease(t: number, start: number, end: number): number {
  const v = clamp((t - start) / (end - start));
  return v * v * (3 - 2 * v);
}

/** Grows from 0 to 1 with a small overshoot, for things that "pop" in. */
export function pop(t: number, start: number, duration = 0.5): number {
  const v = clamp((t - start) / duration);
  return v <= 0 ? 0 : 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2;
}

/** The point at `v` (0–1) on a curve from `a` to `b` that rises `height` in the middle. */
export function arc(a: Point, b: Point, v: number, height: number): Point {
  return [lerp(a[0], b[0], v), lerp(a[1], b[1], v), lerp(a[2], b[2], v) + Math.sin(v * Math.PI) * height];
}
