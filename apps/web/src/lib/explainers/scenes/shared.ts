import { SCENE_SECONDS } from "..";
import type { DrawFrame } from "../draw";
import { ease } from "../time";
import { HEIGHT, World, type Screen } from "../world";

export const PURPLE = "#6c5ce7";
export const PURPLE_DARK = "#4a3f9e";
export const TEAL = "#38bfa7";
export const TEAL_DARK = "#1c8572";
export const RED = "#e5484d";
export const GREEN = "#1f9d74";
export const YELLOW = "#ffd45e";
export const YELLOW_TEXT = "#4a3500";
export const CABLE = "#a99cf5";
export const CABLE_GREEN = "#5cc9a2";

/** A gentle float, so nothing in the sky stands still. */
export const bob = (t: number, phase: number, size = 0.17) => Math.sin((t * Math.PI) / 3 + phase) * size;

/** Fills a monitor's display, leaving a thin frame. */
export const fill = (s: Screen, color: string) => s.rect(0.06, 0.08, 0.94, 0.92, color);

export type Part = {
  draw: (w: World, t: number) => void; // t starts at 0 for each part
  scenes: number;
};

/** Plays the parts one after another in the same sky. Each slides up while the one before it drops away. */
export function playParts(parts: Part[]): DrawFrame {
  const total = parts.reduce((sum, p) => sum + p.scenes, 0) * SCENE_SECONDS;
  return (c, t, font) => {
    const w = new World(15.4, "#2f2470", font);
    w.clouds(t, total, [
      { x: 420, y: 58, scale: 1.15, alpha: 0.55 },
      { x: 120, y: 372, scale: 1.2, alpha: 0.75 },
      { x: 700, y: 150, scale: 0.8, alpha: 0.55 },
      { x: 330, y: 300, scale: 0.95, alpha: 0.6 },
    ]);
    let start = 0;
    for (const { draw, scenes } of parts) {
      const local = t - start;
      const length = scenes * SCENE_SECONDS;
      const enter = start === 0 ? 0 : 1 - ease(local, 0, 0.8);
      const leave = ease(local, length, length + 0.6);
      if (local >= 0 && local <= length + 0.6)
        w.slide(HEIGHT * 1.1 * (enter + leave), () => draw(w, Math.min(local, length - 0.02)));
      start += length;
    }
    w.render(c, "#e9e6ff");
  };
}
