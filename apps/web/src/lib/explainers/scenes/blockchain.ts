import { ease, lerp, pop, type Point } from "../time";
import { mixColor, type Screen, type World } from "../world";
import {
  CABLE,
  GREEN,
  PURPLE,
  PURPLE_DARK,
  RED,
  TEAL,
  TEAL_DARK,
  YELLOW,
  YELLOW_TEXT,
  bob,
  fill,
  playParts,
} from "./shared";

const PEOPLE = ["#ff8a73", "#ffc24a", "#6f9bff"];
const PAID = "Ana → Ben: 5";

/** A record: `rows` lines written so far. The newest one is highlighted. */
const record = (rows: number, highlight = GREEN) => (s: Screen) => {
  fill(s, "#ffffff");
  for (let i = 0; i < Math.min(4, Math.floor(rows)); i++) {
    const v = 0.72 - i * 0.18;
    const newest = i === Math.floor(rows) - 1;
    s.rect(0.14, v, newest ? 0.86 : 0.7 + (i % 2) * 0.1, v + 0.1, newest ? highlight : "#cfc8f3");
  }
};

const face = (s: Screen) => {
  fill(s, "#ffffff");
  s.rect(0.3, 0.52, 0.38, 0.68, PURPLE_DARK);
  s.rect(0.62, 0.52, 0.7, 0.68, PURPLE_DARK);
  s.line([[0.3, 0.36], [0.42, 0.27], [0.58, 0.27], [0.7, 0.36]], PURPLE_DARK, 2.4);
};

/* ---------- Scene 1: one company keeps the record ---------- */

function oneKeeper(w: World, t: number) {
  const ana = w.ground(104, 262);
  const ben = w.ground(536, 262);
  const company = w.ground(320, 208);
  const [az, bz, cz] = [bob(t, 0), bob(t, 2.4), bob(t, 1.2)];
  const fromAna: Point = [...ana, 1.5 + az];
  const toBen: Point = [...ben, 1.5 + bz];
  const desk: Point = [...company, 2 + cz];
  const written = t > 2.4;

  w.addBack((c) => {
    w.cable(c, fromAna, desk, 1.5, 1, CABLE, t, true);
    w.cable(c, desk, toBen, 1.5, 1, CABLE, t, true);
  });
  w.lift(az, () => {
    w.island(...ana, 3.2, "#ffffff", "#b9aef0");
    w.monitor(...ana, PEOPLE[0], face, { scale: 1.25 });
  });
  w.lift(bz, () => {
    w.island(...ben, 3.2, "#ffffff", "#b9aef0");
    w.monitor(...ben, PEOPLE[2], face, { scale: 1.25 });
  });
  w.lift(cz, () => {
    w.island(...company, 6, "#d9d2ff", "#9d8fe6");
    w.bank(company[0] + 0.5, company[1] - 2);
    w.monitor(company[0] - 0.4, company[1] + 1.7, PURPLE, record(written ? 4 : 3), { scale: 1.2, w: 3, h: 2.6 });
  });
  w.message(fromAna, desk, 1.5, ease(t, 0.8, 2.4), "Pay Ben 5", "#ffffff", "#3b2f8f");
  w.bubble([company[0] - 0.4, company[1] + 1.7, 4.2 + cz], PAID, PURPLE, "#ffffff", 0.85 * pop(t, 2.4, 0.4), 1 - ease(t, 3.2, 3.5));
  w.message(desk, toBen, 1.5, ease(t, 3.4, 4.9), "+5", GREEN, "#ffffff", 0.95);
  w.bubble([...ben, 3.6 + bz], "+5", GREEN, "#ffffff", 0.95 * pop(t, 4.9, 0.3));

  w.label("Ana", 104, 340, "#a8432e");
  w.label("Ben", 536, 340, "#2b4fae");
  w.label("One company", 320, 92, PURPLE_DARK);
}

/* ---------- Scenes 2 and 5: a network of computers ---------- */

const NODES: [number, number][] = [[320, 206], [116, 140], [506, 122], [540, 286], [138, 296]];
const LINKS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 3], [1, 2]];

function network(w: World, t: number, screen: (i: number) => (s: Screen) => void, color: (i: number) => string) {
  const at = NODES.map(([x, y]) => w.ground(x, y));
  const z = at.map((_, i) => bob(t, i * 1.4));
  const plug = at.map((p, i): Point => [...p, 1.5 + z[i]]);
  w.addBack((c) => {
    for (const [a, b] of LINKS) w.cable(c, plug[a], plug[b], 1, 1, CABLE, t, true);
  });
  at.forEach((p, i) =>
    w.lift(z[i], () => {
      w.island(...p, 3.4, "#c9f2e6", "#a99ce6");
      w.monitor(...p, color(i), screen(i), { scale: 1.4 });
    }),
  );
  return { plug, above: (i: number): Point => [...at[i], 3.9 + z[i]] };
}

function nodes(w: World, t: number) {
  const copied = (i: number) => t > (i ? 2.5 + i * 0.12 : 0);
  const { plug, above } = network(w, t, (i) => record(copied(i) ? 4 : 0, TEAL), () => TEAL);
  for (let i = 1; i < NODES.length; i++) {
    w.message(plug[0], plug[i], 1, ease(t, 1 + i * 0.12, 2.5 + i * 0.12), "Copy", YELLOW, YELLOW_TEXT, 0.8);
  }
  NODES.forEach((_, i) => w.bubble(above(i), "Same record ✓", GREEN, "#ffffff", 0.72 * pop(t, 3.2 + i * 0.2, 0.4)));
  w.label("Node", 320, 296, TEAL_DARK, ease(t, 0.6, 1));
}

function consensus(w: World, t: number) {
  const checked = (i: number) => t > 2.9 + i * 0.25;
  const agreed = t > 4.5;
  const { plug, above } = network(
    w,
    t,
    () => record(agreed ? 4 : 3, agreed ? GREEN : "#cfc8f3"),
    () => (agreed ? GREEN : TEAL),
  );
  for (let i = 1; i < NODES.length; i++) {
    w.message(plug[0], plug[i], 1, ease(t, 1.1 + i * 0.1, 2.6 + i * 0.1), "New block?", "#ffffff", "#3b2f8f", 0.78);
  }
  NODES.forEach((_, i) => {
    if (agreed) w.bubble(above(i), "Added ✓", GREEN, "#ffffff", 0.8);
    else if (checked(i)) w.bubble(above(i), "OK", TEAL, "#ffffff", 0.8 * pop(t, 2.9 + i * 0.25, 0.3));
  });
  if (t < 1.2) w.bubble(above(0), "New block", PURPLE, "#ffffff", 0.85 * pop(t, 0.5, 0.4));
}

/* ---------- Scene 3: payments are collected into a block ---------- */

const PAYMENTS = [PAID, "Cleo → Dan: 2", "Eve → Finn: 9"];

function makeBlock(w: World, t: number) {
  const people = [w.ground(216, 104), w.ground(150, 200), w.ground(88, 304)];
  const [bx, by] = w.ground(450, 222);
  const bz = bob(t, 2);
  const size = 3.6;
  const a = size / 2;
  const closed = ease(t, 4, 4.6);

  people.forEach((p, i) => {
    const z = bob(t, i * 1.6);
    const from: Point = [...p, 1.5 + z];
    const to: Point = [bx, by, 2 + bz];
    const start = 0.9 + i * 0.75;
    w.lift(z, () => {
      w.island(...p, 2.7, "#ffffff", "#b9aef0");
      w.monitor(...p, PEOPLE[i], face, { scale: 1.12 });
    });
    w.addBack((c) => w.cable(c, from, to, 1.8, 1, CABLE, t, true));
    w.message(from, to, 1.8, ease(t, start, start + 1.4), PAYMENTS[i], YELLOW, YELLOW_TEXT, 0.82);
  });

  w.lift(bz, () => {
    w.island(bx, by, 6, "#d9d2ff", "#9d8fe6");
    w.add(bx + by - 3, (c) => {
      w.glassWall(c, [bx - a, by - a], [bx + a, by - a], size, PURPLE, 0.08);
      w.glassWall(c, [bx - a, by - a], [bx - a, by + a], size, PURPLE, 0.08);
    });
    PAYMENTS.forEach((_, i) => {
      const drop = ease(t, 2.3 + i * 0.75, 2.6 + i * 0.75);
      if (drop > 0) w.add(bx + by + i * 0.1, (c) => w.box(c, [bx - 1.4, by - 1.4, 0.15 + i * 1.1 + (1 - drop) * 1.5], 2.8, 2.8, 0.8, YELLOW));
    });
    w.add(bx + by + 3, (c) => {
      w.glassWall(c, [bx - a, by + a], [bx + a, by + a], size, PURPLE, 0.12 + closed * 0.5);
      w.glassWall(c, [bx + a, by - a], [bx + a, by + a], size, PURPLE, 0.1 + closed * 0.6);
      if (closed > 0) w.box(c, [bx - a, by - a, size], size, size, 0.35 * closed, PURPLE);
    });
  });
  w.bubble([bx, by, 5.4 + bz], "New block ✓", GREEN, "#ffffff", pop(t, 4.6, 0.4));
  w.label("Payments", 78, 66, PURPLE_DARK);
}

/* ---------- Scenes 4 and 6: blocks linked in a row ---------- */

type Row = {
  from: [number, number]; // sheet position of the first block
  step: [number, number];
  size: number;
  shown: (i: number) => number; // 0–1, how far block i has arrived
  linked: (i: number) => number; // 0–1, the link from block i back to the one before it
  broken?: (i: number) => boolean;
  phase?: number;
};

/** Four linked blocks. Returns the point above each one. */
function chainRow(w: World, t: number, o: Row): Point[] {
  const at = [0, 1, 2, 3].map((i) => w.ground(o.from[0] + o.step[0] * i, o.from[1] + o.step[1] * i));
  const z = at.map((_, i) => bob(t, (o.phase ?? 0) + i * 0.9, 0.12) + lerp(9, 0, o.shown(i)));
  const a = o.size / 2;
  at.forEach(([x, y], i) => {
    if (o.shown(i) <= 0) return;
    const broken = o.broken?.(i) ?? false;
    w.lift(z[i], () => {
      w.island(x, y, o.size * 1.6, broken ? "#ffdedb" : "#d9d2ff", "#9d8fe6");
      w.add(x + y, (c) => w.box(c, [x - a, y - a, 0], o.size, o.size, o.size, broken ? RED : PURPLE));
    });
    if (i > 0 && o.linked(i) > 0) {
      const start: Point = [x - a, y, a + z[i]];
      const end: Point = [at[i - 1][0] + a, at[i - 1][1], a + z[i - 1]];
      const v = o.linked(i);
      const tip: Point = [lerp(start[0], end[0], v), lerp(start[1], end[1], v), lerp(start[2], end[2], v)];
      w.add(x + y - 1, (c) => {
        // A changed block still points back correctly; it is the next block that no longer matches it
        if (broken && o.broken?.(i - 1)) {
          // Two loose ends
          w.line(c, [start, [lerp(start[0], end[0], 0.3), lerp(start[1], end[1], 0.3), start[2] - 0.5]], RED, 6);
          w.line(c, [end, [lerp(end[0], start[0], 0.3), lerp(end[1], start[1], 0.3), end[2] - 0.5]], RED, 6);
        } else {
          w.line(c, [start, tip], "#ffffff", 11);
          w.line(c, [start, tip], mixColor(PURPLE, "#ffffff", 0.25), 6);
        }
      });
    }
  });
  return at.map((p, i): Point => [...p, o.size + 0.3 + z[i]]);
}

function chain(w: World, t: number) {
  const tops = chainRow(w, t, {
    from: [92, 142],
    step: [150, 48],
    size: 2.7,
    shown: (i) => (i === 0 ? 1 : ease(t, 0.5 + i * 1.1, 1.2 + i * 1.1)),
    linked: (i) => ease(t, 1.2 + i * 1.1, 1.6 + i * 1.1),
  });
  tops.forEach((p, i) => {
    const start = i === 0 ? 0.6 : 1.3 + i * 1.1;
    w.bubble(p, i === 3 ? "New block" : `Block ${i + 1}`, i === 3 ? GREEN : "#ffffff", i === 3 ? "#ffffff" : PURPLE_DARK, 0.85 * pop(t, start, 0.4));
  });
  w.label("Each block links back to the one before", 214, 352, PURPLE_DARK, ease(t, 2.4, 2.9));
}

function tamper(w: World, t: number) {
  const step: [number, number] = [122, 36];
  // The change is made in block 2; the damage then runs down the chain
  const broken = (i: number) => i > 0 && t > 1.7 + (i - 1) * 0.5;
  const changed = chainRow(w, t, { from: [200, 92], step, size: 1.9, shown: () => 1, linked: () => 1, broken });
  const honest = chainRow(w, t, { from: [74, 226], step, size: 1.9, shown: () => 1, linked: () => 1, phase: 1.5 });

  if (t < 1.7) w.bubble(changed[1], PAID, "#ffffff", PURPLE_DARK, 0.8 * pop(t, 0.5, 0.4));
  else w.bubble(changed[1], "Ana → Ben: 500", RED, "#ffffff", 0.85 * pop(t, 1.7, 0.4));
  w.bubble(changed[3], "Ignored ✕", RED, "#ffffff", 0.9 * pop(t, 3.9, 0.4));
  w.bubble(honest[1], PAID, GREEN, "#ffffff", 0.8 * pop(t, 3.3, 0.4));
  w.label("One changed copy", 92, 62, "#b3261e", ease(t, 1.7, 2.1));
  w.label("Everyone else’s copy", 126, 336, TEAL_DARK, ease(t, 0.6, 1));
}

/** What a blockchain is, in six scenes. The words are in lib/learn/lessons.ts. */
export const drawBlockchain = playParts([
  { draw: oneKeeper, scenes: 1 },
  { draw: nodes, scenes: 1 },
  { draw: makeBlock, scenes: 1 },
  { draw: chain, scenes: 1 },
  { draw: consensus, scenes: 1 },
  { draw: tamper, scenes: 1 },
]);
