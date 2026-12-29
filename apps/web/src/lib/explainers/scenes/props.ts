import { arc, ease, lerp, pop, type Point } from "../time";
import { Screen, disc, faded, mixColor, type World } from "../world";
import { CABLE, GREEN, PURPLE, PURPLE_DARK, RED, TEAL, YELLOW, YELLOW_TEXT, bob, fill, playParts, type Part } from "./shared";

/* The pieces the lessons are built from. Positions are given on the 640 × 400 sheet. */

/** A lesson: one drawing per scene. */
export const lesson = (...draws: Part["draw"][]) => playParts(draws.map((draw) => ({ draw, scenes: 1 })));

/** A floating place in the sky. */
export type Spot = { x: number; y: number; g: [number, number]; z: number };

export const spot = (w: World, t: number, x: number, y: number, phase = 0, z = 0): Spot => ({
  x,
  y,
  g: w.ground(x, y),
  z: bob(t, phase) + z,
});

/** The point in the sky that lands on (x, y) of the sheet. */
export const sky = (w: World, x: number, y: number): Point => [...w.ground(x, y), 0];

/** The point `h` above a spot. */
export const at = (s: Spot, h = 1.5): Point => [...s.g, h + s.z];

export const ORANGE = "#e08a3c";
export const BLUE = "#4f6fe0";
export const PEOPLE = ["#ff8a73", "#ffc24a", "#6f9bff"];

const LOOKS: Record<Look, [string, string]> = {
  ask: ["#ffffff", "#3b2f8f"],
  gold: [YELLOW, YELLOW_TEXT],
  good: [GREEN, "#ffffff"],
  bad: [RED, "#ffffff"],
  main: [PURPLE, "#ffffff"],
  teal: [TEAL, "#ffffff"],
};
export type Look = "ask" | "gold" | "good" | "bad" | "main" | "teal";

/* ---------- Words ---------- */

/** A bubble above a spot, from `start` until `until`. */
export function say(w: World, s: Spot, t: number, start: number, text: string, look: Look, o: { h?: number; until?: number; scale?: number } = {}) {
  const { h = 3.5, until = 99, scale = 0.85 } = o;
  w.bubble(at(s, h), text, ...LOOKS[look], scale * pop(t, start, 0.4), 1 - ease(t, until, until + 0.2));
}

/** A name below a spot. */
export const tag = (w: World, s: Spot, text: string, color = PURPLE_DARK, dy = 74, alpha = 1) => w.label(text, s.x, s.y + dy, color, alpha);

/** A message from one spot to another. */
export function send(w: World, a: Spot, b: Spot, t: number, start: number, end: number, text: string, look: Look, o: { h?: number; scale?: number } = {}) {
  w.message(at(a), at(b), o.h ?? 1.4, ease(t, start, end), text, ...LOOKS[look], o.scale ?? 0.85);
}

export function link(w: World, a: Spot, b: Spot, t: number, o: { h?: number; color?: string; v?: number } = {}) {
  const v = o.v ?? 1;
  w.addBack((c) => w.cable(c, at(a), at(b), o.h ?? 1.4, v, o.color ?? CABLE, t, v === 1));
}

/** A white card with a title and lines of text. */
export function card(w: World, x: number, y: number, width: number, title: string, lines: { text: string; color?: string }[], o: { rows?: number; scale?: number; alpha?: number } = {}) {
  const { rows = lines.length, scale = 1, alpha = 1 } = o;
  if (scale <= 0) return;
  w.addTop((c) =>
    faded(c, alpha, () => {
      const height = 40 + rows * 25;
      c.translate(x, y);
      c.scale(scale, scale);
      c.fillStyle = "#d3cbf7";
      c.beginPath();
      c.roundRect(-width / 2, -height / 2 + 5, width, height, 14);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.roundRect(-width / 2, -height / 2, width, height, 14);
      c.fill();
      w.text(c, title, 0, -height / 2 + 26, PURPLE, 17);
      lines.forEach((line, i) => w.text(c, line.text, 0, -height / 2 + 51 + i * 25, line.color ?? "#2f2470", 17, 600));
    }),
  );
}

/** A round coin or token with its ticker. */
export function token(w: World, p: Point, ticker: string, color: string, scale = 1) {
  if (scale <= 0) return;
  w.addTop((c) => {
    c.translate(...w.project(p));
    c.scale(scale, scale);
    disc(c, 0, 3, 23, mixColor(color, "#2f2470", 0.35));
    disc(c, 0, 0, 23, color);
    disc(c, 0, 0, 19, mixColor(color, "#ffffff", 0.18));
    w.text(c, ticker, 0, 5, "#ffffff", ticker.length > 3 ? 12 : 14);
  });
}

/** A key or a padlock on a round badge. */
export function icon(w: World, p: Point, kind: "key" | "locked" | "open", color = PURPLE, scale = 1) {
  if (scale <= 0) return;
  w.addTop((c) => {
    c.translate(...w.project(p));
    c.scale(scale, scale);
    disc(c, 0, 0, 23, "#ffffff");
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 3.6;
    c.lineCap = "round";
    c.lineJoin = "round";
    if (kind === "key") {
      c.stroke(new Path2D("M-1 0a5.5 5.5 0 1 0 -11 0a5.5 5.5 0 1 0 11 0M0 0H12M12 0V6M6 0V5"));
      return;
    }
    c.stroke(new Path2D(kind === "open" ? "M-5 -3V-7A5.5 5.5 0 0 1 5 -10" : "M-6 -2V-6A6 6 0 0 1 6 -6V-2"));
    c.beginPath();
    c.roundRect(-10, -2, 20, 14, 3);
    c.fill();
  });
}

/* ---------- Screens ---------- */

export const face = (s: Screen) => {
  fill(s, "#ffffff");
  s.rect(0.3, 0.52, 0.38, 0.68, PURPLE_DARK);
  s.rect(0.62, 0.52, 0.7, 0.68, PURPLE_DARK);
  s.line([[0.3, 0.36], [0.42, 0.27], [0.58, 0.27], [0.7, 0.36]], PURPLE_DARK, 2.4);
};

/** A record: `rows` lines written so far. The newest one is highlighted. */
export const record = (rows: number, highlight = GREEN) => (s: Screen) => {
  fill(s, "#ffffff");
  for (let i = 0; i < Math.min(4, rows); i++) {
    const v = 0.72 - i * 0.18;
    const newest = i === rows - 1;
    s.rect(0.14, v, newest ? 0.86 : 0.7 + (i % 2) * 0.1, v + 0.1, newest ? highlight : "#cfc8f3");
  }
};

export const words = (text: string, color = PURPLE_DARK, background = "#ffffff", size = 14) => (s: Screen) => {
  fill(s, background);
  s.text(text, 0.36, color, size);
};

/** Blinking dots: the computer is working. */
export const working = (t: number) => (s: Screen) => {
  fill(s, "#ffffff");
  for (const j of [0, 1, 2]) s.rect(0.26 + j * 0.2, 0.42, 0.34 + j * 0.2, 0.56, Math.sin(t * 7 - j) > 0 ? PURPLE : "#d3cbf7");
};

/** Lines of program code. `bug` marks one of them red. */
export const code = (bug = false) => (s: Screen) => {
  fill(s, "#ffffff");
  [[0.14, 0.5], [0.24, 0.8], [0.24, 0.66], [0.14, 0.4]].forEach(([from, to], i) => {
    const v = 0.74 - i * 0.18;
    s.rect(from, v, to, v + 0.1, bug && i === 2 ? RED : i % 3 ? "#b9aef0" : PURPLE);
  });
};

/* ---------- Objects ---------- */

type ComputerOptions = { scale?: number; island?: number; top?: string };

export function computer(w: World, s: Spot, color: string, screen: (s: Screen) => void, o: ComputerOptions = {}) {
  w.lift(s.z, () => {
    w.island(...s.g, o.island ?? 3, o.top ?? "#ffffff", "#b9aef0");
    w.monitor(...s.g, color, screen, { scale: o.scale ?? 1.25 });
  });
}

/** Someone using the network: a computer with a smile. */
export function person(w: World, s: Spot, i: number, name?: string) {
  computer(w, s, PEOPLE[i % 3], face);
  if (name) tag(w, s, name, ["#a8432e", "#8a5a00", "#2b4fae"][i % 3]);
}

/** A phone with a wallet app. */
export function phone(w: World, s: Spot, screen: (s: Screen) => void, color = PURPLE) {
  const [x, y] = s.g;
  const [width, height] = [2.1, 3.5];
  w.lift(s.z, () => {
    w.island(x, y, 3, "#ffffff", "#b9aef0");
    w.add(x + y, (c) => {
      w.box(c, [x - 0.15, y - width / 2, 0], 0.3, width, height, color);
      screen(new Screen(w, c, (u, v) => [x + 0.15, y + width / 2 - u * width, v * height]));
    });
  });
}

export const balance = (amount: string, color = PURPLE_DARK) => (s: Screen) => {
  s.rect(0.08, 0.05, 0.92, 0.95, "#ffffff");
  s.rect(0.2, 0.8, 0.8, 0.87, "#cfc8f3");
  s.text(amount, 0.48, color, amount.length > 3 ? 11 : 20);
  s.rect(0.2, 0.18, 0.8, 0.3, PURPLE);
};

/** A blockchain: an island with a row of linked blocks. */
export function chainIsland(w: World, s: Spot, name: string, o: { size?: number; color?: string; blocks?: number; dy?: number } = {}) {
  const { size = 5.4, color = BLUE, blocks = 3, dy } = o;
  const [x, y] = s.g;
  const step = (size - 0.6) / blocks;
  const b = step * 0.76;
  w.lift(s.z, () => {
    w.island(x, y, size, mixColor(color, "#ffffff", 0.72), mixColor(color, "#d3cdf5", 0.5), x + y - size);
    for (let i = 0; i < blocks; i++) {
      const by = y - size / 2 + 0.3 + (step - b) / 2 + i * step;
      w.add(x + by + b, (c) => {
        w.box(c, [x - b / 2, by, 0], b, b, b, color);
        if (i < blocks - 1) w.line(c, [[x, by + b, b / 2], [x, by + step, b / 2]], mixColor(color, "#2f2470", 0.5), 3.4);
      });
    }
  });
  if (name) tag(w, s, name, mixColor(color, "#2f2470", 0.55), dy ?? 40 + size * 11.5);
}

/** Glass walls around a spot. Shapes added in `inside` appear between the back and front walls. */
export function glassBox(w: World, x: number, y: number, size: number, height: number, inside: () => void, color = PURPLE, front = 0.12) {
  const a = size / 2;
  w.add(x + y - size + 0.1, (c) => {
    w.glassWall(c, [x - a, y - a], [x + a, y - a], height, color, 0.08);
    w.glassWall(c, [x - a, y - a], [x - a, y + a], height, color, 0.08);
  });
  inside();
  w.add(x + y + size, (c) => {
    w.glassWall(c, [x - a, y + a], [x + a, y + a], height, color, front);
    w.glassWall(c, [x + a, y - a], [x + a, y + a], height, color, front * 0.85);
  });
}

/** A block being filled: each item in `slabs` is 0–1, how far it has dropped in. `closed` seals the block. */
export function blockBox(w: World, s: Spot, slabs: number[], closed: number) {
  const [x, y] = s.g;
  const size = 3.6;
  w.lift(s.z, () => {
    w.island(x, y, 6, "#d9d2ff", "#9d8fe6", x + y - 6);
    glassBox(
      w,
      x,
      y,
      size,
      size,
      () =>
        slabs.forEach((drop, i) => {
          if (drop > 0) w.add(x + y + i * 0.1, (c) => w.box(c, [x - 1.4, y - 1.4, 0.15 + i * 1.1 + (1 - drop) * 1.5], 2.8, 2.8, 0.8, YELLOW));
        }),
      PURPLE,
      0.12 + closed * 0.55,
    );
    if (closed > 0) w.add(x + y + size + 0.1, (c) => w.box(c, [x - size / 2, y - size / 2, size], size, size, 0.35 * closed, PURPLE));
  });
}

/** Transactions waiting in a glass box, slowly floating around. */
export function waitingBox(w: World, s: Spot, count: number, t: number) {
  const [x, y] = s.g;
  w.lift(s.z, () => {
    w.island(x, y, 6, "#d9d2ff", "#9d8fe6", x + y - 6);
    glassBox(w, x, y, 4.4, 3.6, () => {
      for (let i = 0; i < Math.min(9, count); i++) {
        const cx = x - 1.35 + (i % 3) * 1.35;
        const cy = y - 1.35 + Math.floor(i / 3) * 1.35;
        const z = 0.9 + ((i * 7) % 5) * 0.3 + Math.sin(t * 1.5 + i * 2) * 0.25;
        w.add(cx + cy, (c) => w.box(c, [cx - 0.4, cy - 0.4, z], 0.8, 0.8, 0.8, YELLOW));
      }
    });
  });
}

/** A computer next to a glass safe with locked coins. `lost` (0–1) drops two of them. */
export function staker(w: World, s: Spot, screen: (s: Screen) => void, o: { count: number; color?: string; failed?: boolean; lost?: number }) {
  const { count, color = TEAL, failed = false, lost = 0 } = o;
  const [x, y] = s.g;
  const [sx, sy] = [x + 1.1, y - 1];
  w.lift(s.z, () => {
    w.island(x, y, 5, failed ? "#ffdedb" : "#c9f2e6", "#a99ce6");
    w.monitor(x - 1, y + 1.1, failed ? RED : color, screen, { scale: 1.2 });
    glassBox(w, sx, sy, 2.3, 2.2, () => w.coins(sx, sy, lost > 0 ? count - 2 : count), PURPLE, 0.14);
    if (lost > 0 && lost < 1) {
      const [cx, cy, cz] = arc([sx, sy, 1.2], [sx + 3.4, sy + 1.4, -7], lost, 4);
      w.lift(cz, () => w.coins(cx, cy, 2));
    }
  });
  return [sx, sy, 3 + s.z] as Point; // above the safe
}

/** Coins dropping in one by one from `start`. */
export const filling = (t: number, start: number, most = 5) => Math.min(most, Math.max(0, Math.floor((t - start) / 0.22)));

/* ---------- A network of computers ---------- */

export const NODES: [number, number][] = [[320, 206], [116, 140], [506, 122], [540, 286], [138, 296]];
const LINKS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 3], [1, 2]];

export function network(w: World, t: number, o: { screen: (i: number) => (s: Screen) => void; color: (i: number) => string; shown?: (i: number) => number }) {
  const { screen, color, shown = () => 1 } = o;
  const spots = NODES.map(([x, y], i) => spot(w, t, x, y, i * 1.4, -20 * (1 - shown(i))));
  for (const [a, b] of LINKS) {
    const ready = Math.min(shown(a), shown(b));
    if (ready > 0.95) link(w, spots[a], spots[b], t, { h: 1 });
  }
  spots.forEach((s, i) => {
    if (shown(i) > 0) computer(w, s, color(i), screen(i), { scale: 1.4, island: 3.4, top: "#c9f2e6" });
  });
  return spots;
}

/* ---------- Blocks linked in a row ---------- */

export type Row = {
  from: [number, number]; // sheet position of the first block
  step: [number, number];
  size: number;
  shown?: (i: number) => number; // 0–1, how far block i has arrived
  linked?: (i: number) => number; // 0–1, the link from block i back to the one before it
  broken?: (i: number) => boolean;
  color?: (i: number) => string | undefined;
  phase?: number;
};

/** Four linked blocks. Returns the point above each one. */
export function chainRow(w: World, t: number, o: Row): Point[] {
  const { shown = () => 1, linked = () => 1, broken = () => false, color = () => undefined, phase = 0 } = o;
  const places = [0, 1, 2, 3].map((i) => w.ground(o.from[0] + o.step[0] * i, o.from[1] + o.step[1] * i));
  const z = places.map((_, i) => bob(t, phase + i * 0.9, 0.12) + lerp(9, 0, shown(i)));
  const a = o.size / 2;
  places.forEach(([x, y], i) => {
    if (shown(i) <= 0) return;
    w.lift(z[i], () => {
      w.island(x, y, o.size * 1.6, broken(i) ? "#ffdedb" : "#d9d2ff", "#9d8fe6");
      w.add(x + y, (c) => w.box(c, [x - a, y - a, 0], o.size, o.size, o.size, color(i) ?? (broken(i) ? RED : PURPLE)));
    });
    if (i === 0 || linked(i) <= 0) return;
    const start: Point = [x - a, y, a + z[i]];
    const end: Point = [places[i - 1][0] + a, places[i - 1][1], a + z[i - 1]];
    const between = (p: Point, q: Point, v: number, drop = 0): Point => [lerp(p[0], q[0], v), lerp(p[1], q[1], v), lerp(p[2], q[2], v) - drop];
    w.add(x + y - 1, (c) => {
      // A changed block still points back correctly; it is the next block that no longer matches it
      if (broken(i) && broken(i - 1)) {
        w.line(c, [start, between(start, end, 0.3, 0.5)], RED, 6);
        w.line(c, [end, between(end, start, 0.3, 0.5)], RED, 6);
      } else {
        const tip = between(start, end, linked(i));
        w.line(c, [start, tip], "#ffffff", 11);
        w.line(c, [start, tip], mixColor(PURPLE, "#ffffff", 0.25), 6);
      }
    });
  });
  return places.map((p, i): Point => [...p, o.size + 0.3 + z[i]]);
}

/* ---------- Pieces the project explainers share ---------- */

/** A white card with a bar that is `v` (0–1) full. `mark` draws a line at the level needed. */
export function meter(w: World, x: number, y: number, width: number, title: string, v: number, o: { mark?: number; color?: string } = {}) {
  card(w, x, y, width + 50, title, [{ text: "" }]);
  w.addTop((c) => {
    c.fillStyle = "#e3def9";
    c.beginPath();
    c.roundRect(x - width / 2, y + 4, width, 12, 6);
    c.fill();
    c.fillStyle = o.color ?? TEAL;
    c.beginPath();
    c.roundRect(x - width / 2, y + 4, Math.max(12, width * v), 12, 6);
    c.fill();
    if (o.mark == null) return;
    c.fillStyle = PURPLE_DARK;
    c.fillRect(x - width / 2 + width * o.mark, y, 2.5, 20);
  });
}

/** A glass pool of coins, shared by many people. `full` is 0–1. */
export function pool(w: World, s: Spot, full: number, name?: string) {
  const [x, y] = s.g;
  w.lift(s.z, () => {
    w.island(x, y, 6, "#d9d2ff", "#9d8fe6", x + y - 6);
    glassBox(w, x, y, 4.6, 2.6, () => {
      for (const [dx, dy] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
        const count = Math.round(full * 5);
        if (count > 0) w.coins(x + dx, y + dy, count);
      }
    });
  });
  if (name) tag(w, s, name, PURPLE_DARK, 108);
}

/** A small fire. `size` 0–1. */
export function fire(w: World, p: Point, size: number, t: number) {
  if (size <= 0) return;
  w.addTop((c) => {
    c.translate(...w.project(p));
    for (const [color, scale, phase] of [["#ff7a45", 1, 0], ["#ffb13d", 0.68, 1], ["#ffe07a", 0.38, 2]] as const) {
      const s = size * scale;
      const lean = Math.sin(t * 7 + phase) * 5;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(lean * s, -62 * s);
      c.bezierCurveTo(8 * s, -40 * s, 30 * s, -30 * s, 24 * s, -8 * s);
      c.bezierCurveTo(18 * s, 8 * s, -18 * s, 8 * s, -24 * s, -8 * s);
      c.bezierCurveTo(-30 * s, -30 * s, -10 * s, -36 * s, lean * s, -62 * s);
      c.fill();
    }
  });
}

/** A fee that is partly burned. The rest goes to the validator. */
export function feeSplit(w: World, t: number, o: { chain: string; color?: string; fee: string; burned: string; paid: string; earned: string }) {
  const ana = spot(w, t, 104, 250);
  const chain = spot(w, t, 312, 226, 1);
  const validator = spot(w, t, 534, 122, 2);
  const burn = spot(w, t, 534, 330, 3);
  link(w, ana, chain, t);
  link(w, chain, validator, t);
  link(w, chain, burn, t, { h: 0.6 });
  person(w, ana, 0, "Ana");
  chainIsland(w, chain, o.chain, { color: o.color });
  computer(w, validator, TEAL, record(4, TEAL), { top: "#c9f2e6" });
  tag(w, validator, "Validator", "#1c8572");
  w.lift(burn.z, () => w.island(...burn.g, 3.6, "#ffe3d3", "#b9aef0"));
  fire(w, at(burn, 0.1), 0.62 + 0.38 * ease(t, 3.4, 3.8) * (1 - ease(t, 4.6, 5.4)), t);
  send(w, ana, chain, t, 0.5, 1.8, o.fee, "gold");
  send(w, chain, burn, t, 2.1, 3.5, o.burned, "ask", { h: 0.6 });
  send(w, chain, validator, t, 2.3, 3.7, o.paid, "teal");
  say(w, validator, t, 3.7, o.earned, "good");
  w.bubble(at(burn, 4), "Gone for good", RED, "#ffffff", 0.85 * pop(t, 3.7, 0.4));
}

/** Three voters on the left and a computer on the right that changes when the vote passes. */
export function ballot(w: World, t: number, o: { voter: (s: Spot, i: number) => void; question: string; before: string; after: string; name: string }) {
  const voters = [spot(w, t, 100, 128), spot(w, t, 240, 224, 1), spot(w, t, 100, 312, 2)];
  const target = spot(w, t, 498, 252, 3);
  const passed = t > 3.6;
  voters.forEach((s) => link(w, s, target, t));
  voters.forEach((s, i) => {
    o.voter(s, i);
    send(w, s, target, t, 0.9 + i * 0.5, 2.3 + i * 0.5, i === 1 ? "No" : "Yes", i === 1 ? "ask" : "good");
  });
  computer(w, target, passed ? GREEN : BLUE, words(passed ? o.after : o.before, passed ? GREEN : PURPLE_DARK, "#ffffff", 20), { scale: 2, island: 4.8 });
  tag(w, target, o.name, undefined, 100);
  meter(w, 470, 62, 190, o.question, 0.75 * ease(t, 2.2, 3.5), { mark: 0.5, color: passed ? GREEN : TEAL });
  say(w, target, t, 3.8, "Passed ✓", "good", { h: 6 });
}
