import { arc, clamp, lerp, type Point } from "./time";

/** Scenes are drawn on a 640 × 400 sheet, then scaled to the canvas. */
export const WIDTH = 640;
export const HEIGHT = 400;

export type Ctx = CanvasRenderingContext2D;
type Paint = (c: Ctx) => void;

/** Mixes two #rrggbb colors. */
export function mixColor(from: string, to: string, amount: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const a = clamp(amount);
  return `#${[0, 1, 2]
    .map((i) => Math.round(lerp(channel(from, i), channel(to, i), a)).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Runs `draw` with everything it paints faded to `alpha`. */
export function faded(c: Ctx, alpha: number, draw: Paint) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= clamp(alpha);
  draw(c);
  c.restore();
}

export function disc(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

/**
 * One frame of a 3D-looking world. x runs down-right, y runs down-left and z runs up.
 * Shapes are collected first, then painted from far to near.
 */
export class World {
  private back: Paint[] = [];
  private items: { depth: number; paint: Paint }[] = [];
  private glows: Paint[] = [];
  private top: Paint[] = [];
  private raise = 0;
  private shift = 0;

  constructor(
    readonly unit: number,
    private ink: string, // the color that shadows lean towards
    private font: string,
  ) {}

  /** World point → position on the sheet. */
  project([x, y, z]: Point): [number, number] {
    return [WIDTH / 2 + (x - y) * this.unit, HEIGHT / 2 + ((x + y) * this.unit) / 2 - z * this.unit];
  }

  /** Position on the sheet → the world point on the ground (z = 0) that lands there. */
  ground(sheetX: number, sheetY: number): [number, number] {
    const across = (sheetX - WIDTH / 2) / this.unit;
    const down = ((sheetY - HEIGHT / 2) * 2) / this.unit;
    return [(down + across) / 2, (down - across) / 2];
  }

  /** Everything added inside `build` is painted `shift` lower on the sheet, to slide a whole scene in or out. */
  slide(shift: number, build: () => void) {
    const before = this.shift;
    this.shift = before + shift;
    build();
    this.shift = before;
  }

  private moved(paint: Paint, shift: number): Paint {
    return (c) => {
      c.save();
      c.translate(0, shift);
      paint(c);
      c.restore();
    };
  }

  addBack(paint: Paint) {
    this.back.push(this.moved(paint, this.shift));
  }

  addGlow(paint: Paint) {
    this.glows.push(this.moved(paint, this.shift));
  }

  addTop(paint: Paint) {
    this.top.push(this.moved(paint, this.shift));
  }

  /** Adds a shape. Higher depth = nearer to the viewer. */
  add(depth: number, paint: Paint) {
    this.items.push({ depth, paint: this.moved(paint, this.shift - this.raise * this.unit) });
  }

  /** Everything added inside `build` floats `z` higher. */
  lift(z: number, build: () => void) {
    const before = this.raise;
    this.raise = before + z;
    build();
    this.raise = before;
  }

  render(c: Ctx, background: string) {
    c.fillStyle = background;
    c.fillRect(0, 0, WIDTH, HEIGHT);
    this.items.sort((a, b) => a.depth - b.depth);
    for (const paint of [...this.back, ...this.items.map((i) => i.paint), ...this.glows, ...this.top]) paint(c);
  }

  /* ---------- Basic shapes (paint straight away) ---------- */

  face(c: Ctx, points: Point[], color: string) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...this.project(p)) : c.moveTo(...this.project(p))));
    c.closePath();
    c.fill();
  }

  line(c: Ctx, points: Point[], color: string, width: number) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...this.project(p)) : c.moveTo(...this.project(p))));
    c.stroke();
  }

  box(c: Ctx, [x, y, z]: Point, w: number, d: number, h: number, color: string) {
    const X = x + w;
    const Y = y + d;
    const Z = z + h;
    this.face(c, [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], color);
    this.face(c, [[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], mixColor(color, this.ink, 0.16));
    this.face(c, [[X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z]], mixColor(color, this.ink, 0.34));
  }

  glassWall(c: Ctx, a: [number, number], b: [number, number], h: number, color: string, alpha: number) {
    const points: Point[] = [[...a, 0], [...b, 0], [...b, h], [...a, h]];
    faded(c, alpha, () => this.face(c, points, color));
    faded(c, 0.75, () => this.line(c, [...points, points[0], points[1]], color, 2));
  }

  text(c: Ctx, value: string, x: number, y: number, color: string, size: number, weight = 700) {
    c.font = `${weight} ${size}px ${this.font}`;
    c.textAlign = "center";
    c.fillStyle = color;
    c.fillText(value, x, y);
  }

  /* ---------- Objects ---------- */

  /** A floating island, centered on (x, y), with its top at z = 0. */
  island(x: number, y: number, size: number, top: string, rock: string, depth = x + y - 0.6) {
    const a = size / 2;
    const deep = size * 0.55;
    const z = -0.45;
    const left: Point = [x - a, y + a, z];
    const front: Point = [x + a, y + a, z];
    const right: Point = [x + a, y - a, z];
    const tip: Point = [x + a * 0.2, y + a * 0.2, z - deep * 1.2];
    this.add(depth, (c) => {
      this.face(c, [left, front, tip, [x - a * 0.45, y + a * 0.75, z - deep * 0.62]], mixColor(rock, this.ink, 0.06));
      this.face(c, [front, right, [x + a * 0.75, y - a * 0.45, z - deep * 0.55], tip], mixColor(rock, this.ink, 0.24));
      this.box(c, [x - a, y - a, z], size, size, 0.45, top);
    });
  }

  /** A computer. `screen` draws on its display. */
  monitor(x: number, y: number, color: string, screen: (s: Screen) => void, opts: { scale?: number; w?: number; h?: number } = {}) {
    const { scale = 1, w = 2.7, h = 1.9 } = opts;
    this.add(x + y, (c) => {
      const [px, py] = this.project([x, y, 0]);
      c.translate(px, py);
      c.scale(scale, scale);
      c.translate(-px, -py);
      this.box(c, [x - 0.5, y - 0.7, 0], 1, 1.4, 0.14, "#dcd8f2");
      this.box(c, [x - 0.12, y - 0.18, 0.14], 0.24, 0.36, 0.55, "#c4bde8");
      this.box(c, [x - 0.17, y - w / 2, 0.65], 0.34, w, h, color);
      screen(new Screen(this, c, (u, v) => [x + 0.17, y + w / 2 - u * w, 0.65 + v * h]));
    });
  }

  /** A stack of coins standing on (x, y). */
  coins(x: number, y: number, count: number) {
    this.add(x + y, (c) => {
      const [px, py] = this.project([x, y, 0]);
      const r = this.unit * 0.8;
      const step = this.unit * 0.3;
      for (let i = 0; i < count; i++) {
        const top = py - (i + 1) * step;
        c.fillStyle = "#d9921a";
        c.beginPath();
        c.ellipse(px, top + step, r, r / 2, 0, 0, Math.PI);
        c.ellipse(px, top, r, r / 2, 0, Math.PI, 0);
        c.fill();
        c.fillStyle = "#ffcb45";
        c.beginPath();
        c.ellipse(px, top, r, r / 2, 0, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  /** A die showing 5 on top, sitting `z` above the ground. */
  die(x: number, y: number, z: number, size: number) {
    this.add(x + y + 0.1, (c) => {
      const a = size / 2;
      this.box(c, [x - a, y - a, z], size, size, size, "#ffffff");
      const pip = (p: Point) => disc(c, ...this.project(p), this.unit * size * 0.07, "#4a3f9e");
      for (const [u, v] of [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) pip([x + u * a * 0.55, y + v * a * 0.55, z + size]);
      pip([x, y + a, z + a]);
      for (const u of [-1, 0, 1]) pip([x + a, y + u * a * 0.55, z + a + u * a * 0.55]);
    });
  }

  /** A bank with columns. */
  bank(x: number, y: number) {
    this.add(x + y, (c) => {
      this.box(c, [x - 1.5, y - 1.5, 0], 3, 3, 0.3, "#f4f1ff");
      this.box(c, [x - 1.1, y - 1.1, 0.3], 2.2, 2.2, 1.9, "#8f7ff5");
      for (const i of [0, 1, 2, 3]) {
        this.box(c, [x - 1.3 + i * 0.75, y + 1.1, 0.3], 0.35, 0.3, 1.9, "#ffffff");
        this.box(c, [x + 1.1, y - 1.3 + i * 0.75, 0.3], 0.3, 0.35, 1.9, "#ffffff");
      }
      this.box(c, [x - 1.5, y - 1.5, 2.2], 3, 3, 0.35, "#ffffff");
      this.box(c, [x - 0.9, y - 0.9, 2.55], 1.8, 1.8, 0.4, "#ffffff");
    });
  }

  /** A speech bubble pointing at `p`. */
  bubble(p: Point, label: string, background: string, color: string, scale = 1, alpha = 1) {
    if (scale <= 0 || alpha <= 0) return;
    this.addTop((c) =>
      faded(c, alpha, () => {
        c.font = `700 21px ${this.font}`;
        const w = c.measureText(label).width + 30;
        c.translate(...this.project(p));
        c.scale(scale, scale);
        c.fillStyle = background;
        c.beginPath();
        c.moveTo(-7, -8);
        c.lineTo(7, -8);
        c.lineTo(0, 1);
        c.closePath();
        c.fill();
        c.beginPath();
        c.roundRect(-w / 2, -42, w, 36, 18);
        c.fill();
        this.text(c, label, 0, -17, color, 21);
      }),
    );
  }

  private curve(a: Point, b: Point, height: number, from: number, to: number): Point[] {
    return Array.from({ length: 17 }, (_, i) => arc(a, b, lerp(from, to, i / 16), height));
  }

  /** A connection between two computers, drawn up to `progress`. Data runs along it once `flowing`. */
  cable(c: Ctx, a: Point, b: Point, height: number, progress: number, color: string, t: number, flowing: boolean) {
    if (progress <= 0) return;
    const points = this.curve(a, b, height, 0, progress);
    this.line(c, points, "#ffffff", 9);
    this.line(c, points, color, 4);
    if (!flowing) return;
    for (let j = 0; j < 3; j++) disc(c, ...this.project(arc(a, b, (t * 0.25 + j / 3) % 1, height)), 2.2, "#ffffff");
  }

  /** A message flying from `a` to `b`, with light trailing behind it. */
  message(a: Point, b: Point, height: number, v: number, label: string, background: string, color: string, scale = 0.88) {
    if (v <= 0 || v >= 1) return;
    const light = background === "#ffffff" ? "#8f7ff5" : background;
    const p = arc(a, b, v, height);
    this.addGlow((c) => {
      const [x, y] = this.project(p);
      faded(c, 0.85, () => this.line(c, this.curve(a, b, height, Math.max(0, v - 0.35), v), light, 6));
      faded(c, 0.3, () => disc(c, x, y, 10, light));
      disc(c, x, y, 4.5, "#ffffff");
    });
    this.bubble([p[0], p[1], p[2] + 0.45], label, background, color, scale, Math.min(1, v * 9, (1 - v) * 12));
  }

  /** A crossed-out Wi-Fi sign. */
  offline(p: Point, scale: number, alpha: number) {
    if (scale <= 0) return;
    this.addTop((c) =>
      faded(c, alpha, () => {
        c.translate(...this.project(p));
        c.scale(scale, scale);
        disc(c, 0, 0, 23, "#ffffff");
        c.lineCap = "round";
        const stroke = (path: string, color: string, width: number) => {
          c.strokeStyle = color;
          c.lineWidth = width;
          c.stroke(new Path2D(path));
        };
        stroke("M-12 -4A17 17 0 0 1 12 -4M-7 2A10 10 0 0 1 7 2", "#e5484d", 3.4);
        disc(c, 0, 8, 2.8, "#e5484d");
        stroke("M-13 -13L13 13", "#ffffff", 8);
        stroke("M-13 -13L13 13", "#e5484d", 3.4);
      }),
    );
  }

  /** Clouds drifting past. Each crosses the sky once per `loop` seconds, so the loop has no jump. */
  clouds(t: number, loop: number, clouds: { x: number; y: number; scale: number; alpha: number }[]) {
    for (const cloud of clouds)
      this.addBack((c) => {
        const span = WIDTH + 180;
        c.translate(((cloud.x + (t / loop) * span) % span) - 90, cloud.y);
        c.scale(cloud.scale, cloud.scale);
        c.globalAlpha = cloud.alpha;
        c.fillStyle = "#ffffff";
        // One path, so the overlapping parts don't show through.
        c.beginPath();
        c.roundRect(-46, -12, 92, 24, 12);
        c.moveTo(3, -14);
        c.arc(-14, -14, 17, 0, Math.PI * 2);
        c.moveTo(26, -10);
        c.arc(13, -10, 13, 0, Math.PI * 2);
        c.fill();
      });
  }

  /** A name with a thin line to the thing it names. */
  callout(value: string, x: number, y: number, to: Point, color: string, alpha = 1) {
    this.addTop((c) =>
      faded(c, alpha, () => {
        const [px, py] = this.project(to);
        c.strokeStyle = color;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x, y + 6);
        c.lineTo(px, py);
        c.stroke();
        disc(c, px, py, 3, color);
      }),
    );
    this.label(value, x, y, color, alpha);
  }

  label(value: string, x: number, y: number, color: string, alpha = 1) {
    this.addTop((c) => faded(c, alpha, () => this.text(c, value, x, y, color, 18, 600)));
  }
}

/** The display of a monitor: u runs left to right and v bottom to top, both 0–1. */
export class Screen {
  constructor(
    private world: World,
    private c: Ctx,
    private at: (u: number, v: number) => Point,
  ) {}

  rect(u0: number, v0: number, u1: number, v1: number, color: string) {
    this.world.face(this.c, [this.at(u0, v0), this.at(u1, v0), this.at(u1, v1), this.at(u0, v1)], color);
  }

  line(points: [number, number][], color: string, width: number) {
    this.world.line(this.c, points.map(([u, v]) => this.at(u, v)), color, width);
  }

  text(value: string, v: number, color: string, size: number) {
    const [x, y] = this.world.project(this.at(0.5, v));
    this.c.save();
    this.c.transform(1, -0.5, 0, 1, x, y); // lean the text with the screen
    this.world.text(this.c, value, 0, 0, color, size);
    this.c.restore();
  }
}
