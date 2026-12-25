import { SCENE_SECONDS } from "..";
import type { DrawFrame } from "../draw";
import { arc, ease, lerp, pop, type Point } from "../time";
import { HEIGHT, World, mixColor, type Screen } from "../world";

const EACH = [0, 1, 2];
const CURVE = 1.5; // how high cables arch

const PURPLE = "#6c5ce7";
const PURPLE_DARK = "#4a3f9e";
const TEAL = "#38bfa7";
const TEAL_DARK = "#1c8572";
const RED = "#e5484d";
const GREEN = "#1f9d74";
const BLUE = "#4f6fe0";
const BLUE_DARK = "#2b3f96";
const YELLOW = "#ffd45e";
const YELLOW_TEXT = "#4a3500";
const CABLE = "#a99cf5";
const CABLE_GREEN = "#5cc9a2";

/** A gentle float, so nothing in the sky stands still. */
const bob = (t: number, phase: number, size = 0.17) => Math.sin((t * Math.PI) / 3 + phase) * size;

/* ---------- Pieces used in several scenes ---------- */

const fill = (s: Screen, color: string) => s.rect(0.06, 0.08, 0.94, 0.92, color);

const websiteScreen = (t: number, i: number, bar: string) => (s: Screen) => {
  fill(s, "#ffffff");
  s.rect(0.06, 0.74, 0.94, 0.92, bar);
  s.rect(0.12, 0.79, 0.17, 0.87, "#ffffff");
  s.rect(0.21, 0.79, 0.26, 0.87, "#ffffff");
  s.rect(0.32, 0.79, 0.86, 0.87, "#ffffff");
  const end = 0.6 + Math.sin(t * 1.6 + i * 2) * 0.06;
  s.line([[0.14, 0.24], [0.32, 0.4], [0.48, 0.3], [0.66, 0.52], [0.86, end]], "#2fae86", 2.6);
};

/** Shows `value`, or blinking dots while there is none. */
const operatorScreen = (t: number, value: string | null, wrong = false) => (s: Screen) => {
  fill(s, wrong ? "#ffe3e1" : "#e4fbf4");
  if (value) s.text(value, 0.36, wrong ? "#b3261e" : "#0f6b58", value.length > 5 ? 10 : 14);
  else for (const j of EACH) s.rect(0.26 + j * 0.2, 0.42, 0.34 + j * 0.2, 0.56, Math.sin(t * 6 - j) > 0 ? TEAL : "#b5e8dc");
};

const appScreen = (value: string, done: boolean, size = 17) => (s: Screen) => {
  fill(s, done ? "#dff8ec" : "#ffffff");
  s.text(value, value === "?" ? 0.32 : 0.36, done ? "#0f6b4a" : BLUE_DARK, value === "?" ? 24 : size);
};

function operator(w: World, [x, y]: [number, number], z: number, screen: (s: Screen) => void, wrong = false) {
  w.lift(z, () => {
    w.island(x, y, 2.7, "#c9f2e6", "#a99ce6");
    w.monitor(x, y, wrong ? RED : TEAL, screen, { scale: 1.12 });
  });
}

type Chain = {
  at: [number, number];
  z: number;
  size?: number;
  blocks?: number;
  color?: string;
  screen: (s: Screen) => void;
  done?: boolean; // the app got what it needed
  door?: number; // 0 closed – 1 open
  bump?: number; // 0–1, something just hit the glass
};

/** A blockchain: an island closed in by glass, with its chain of blocks and one app. Returns where the app's cable goes. */
function blockchain(w: World, o: Chain): Point {
  const { at, z, size = 6.6, blocks = 4, color = BLUE, screen, done = false, door = 0, bump = 0 } = o;
  const [cx, cy] = at;
  const k = size / 6.6;
  const height = 3.7 * k;
  const left = cx - size / 2;
  const back = cy - size / 2;
  const right = left + size;
  const front = back + size;
  const gap = 1.4 * k * door;
  const wall = mixColor(color, RED, bump);
  const alpha = 0.16 + bump * 0.3;
  const appX = cx - 1.1 * k;

  w.lift(z, () => {
    w.island(cx, cy, size, mixColor(color, "#ffffff", 0.7), mixColor(color, "#d3cdf5", 0.5), cx + cy - 20);
    w.add(cx + cy - 15, (c) => {
      w.glassWall(c, [left, back], [right, back], height, color, 0.06);
      if (gap > 0) {
        w.glassWall(c, [left, back], [left, cy - gap], height, wall, alpha);
        w.glassWall(c, [left, cy + gap], [left, front], height, wall, alpha);
      } else {
        w.glassWall(c, [left, back], [left, front], height, wall, alpha);
      }
    });
    const step = (size - 0.7) / blocks;
    const block = Math.min(1.2, step * 0.76);
    for (let i = 0; i < blocks; i++) {
      const x = cx + 1.4 * k;
      const y = back + 0.4 + i * step;
      w.add(x + y + block, (c) => {
        w.box(c, [x, y, 0], block, block, block, color);
        const mid = block / 2;
        if (i < blocks - 1) w.line(c, [[x + mid, y + block, mid], [x + mid, y + step, mid]], mixColor(color, "#2f2470", 0.5), 3.4);
      });
    }
    w.monitor(appX, cy, done ? GREEN : color, screen, { w: 3.1, h: 2.4, scale: Math.sqrt(k) });
    w.add(cx + cy + 20, (c) => {
      w.glassWall(c, [left, front], [right, front], height, color, 0.07);
      w.glassWall(c, [right, back], [right, front], height, color, 0.05);
    });
  });
  return [appX, cy, 1.5 + z];
}

/** The last cable, which passes through the glass: drawn on top of the island but behind the app. */
function cableIn(w: World, chain: [number, number], from: Point, app: Point, progress: number, t: number) {
  w.add(chain[0] + chain[1] - 14, (c) => w.cable(c, from, app, 1, progress, CABLE_GREEN, t, progress === 1));
}

/* ---------- Scenes 1–4: how a price gets onto a blockchain ---------- */

const ANSWERS = ["$100", "$250", "$101"];
const ROW = [0, 2, 1]; // each answer's place once sorted
const WRONG = 1;

function priceFeed(w: World, t: number) {
  const rise = (start: number) => -17 * (1 - pop(t, start, 1)); // islands float up from below
  const sites = [w.ground(186, 96), w.ground(114, 184), w.ground(56, 284)];
  const operators = [w.ground(326, 112), w.ground(254, 212), w.ground(186, 322)];
  const [hubX, hubY] = w.ground(396, 206);
  const chain = w.ground(528, 274);
  const siteZ = (i: number) => bob(t, i * 1.7);
  const operatorZ = (i: number) => bob(t, 1 + i * 1.5) + rise(6 + i * 0.2);
  const hubZ = bob(t, 3.1) + rise(12);
  const chainZ = bob(t, 2.2, 0.12);

  const fromSite = (i: number): Point => [...sites[i], 1.4 + siteZ(i)];
  const fromOperator = (i: number): Point => [...operators[i], 1.4 + operatorZ(i)];
  const hub: Point = [hubX, hubY, 2 + hubZ];
  const hubOut: Point = [hubX, hubY - 1.5, 2 + hubZ]; // the right edge of its screen

  const picked = t > 15.7;
  const answered = t > 20.85;

  for (const i of EACH) {
    const wrong = i === WRONG && picked;
    const online = ease(t, 6.9, 7.6);
    const shared = ease(t, 12.7, 13.3);
    w.addBack((c) => {
      w.cable(c, fromOperator(i), fromSite(i), CURVE, online, CABLE, t, online === 1);
      w.cable(c, fromOperator(i), hub, CURVE, shared, CABLE, t, shared === 1);
    });

    w.lift(siteZ(i), () => {
      const color = ["#ff8a73", "#ffc24a", "#6f9bff"][i];
      w.island(...sites[i], 2.7, "#ffffff", "#b9aef0");
      w.monitor(...sites[i], color, websiteScreen(t, i, color), { scale: 1.12 });
    });
    if (t >= 6) operator(w, operators[i], operatorZ(i), operatorScreen(t, t > 10.2 + i * 0.28 ? ANSWERS[i] : null, wrong), wrong);

    const delay = i * 0.28;
    w.message(fromOperator(i), fromSite(i), CURVE, ease(t, 7.6 + delay, 8.8 + delay), "Price?", "#ffffff", "#3b2f8f", 0.8);
    w.message(fromSite(i), fromOperator(i), CURVE, ease(t, 9 + delay, 10.3 + delay), ANSWERS[i], YELLOW, YELLOW_TEXT);
    w.message(fromOperator(i), hub, CURVE, ease(t, 13.3 + delay, 14.6 + delay), ANSWERS[i], YELLOW, YELLOW_TEXT);

    const paid = ease(t, 21.2 + i * 0.2, 22.6 + i * 0.2);
    w.message(hub, fromOperator(i), CURVE, paid, "+ LINK", PURPLE, "#ffffff", 0.85);
    if (paid === 1) w.bubble([...operators[i], 3.3 + operatorZ(i)], "+ LINK", PURPLE, "#ffffff", 0.85);
  }

  // The operators' shared report: the answers in order, with the middle one picked
  if (t > 12)
    w.lift(hubZ, () => {
      w.island(hubX, hubY, 3.1, "#d9d2ff", "#9d8fe6");
      w.monitor(
        hubX,
        hubY,
        PURPLE,
        (s) => {
          s.rect(0.05, 0.05, 0.95, 0.95, "#ffffff");
          for (const i of EACH) {
            const row = ROW[i];
            const low = 0.67 - row * 0.29;
            const middle = row === 1 && picked;
            s.rect(0.1, low, 0.9, low + 0.24, middle ? GREEN : "#efecff");
            if (t > 14.5 + i * 0.28) s.text(ANSWERS[i], low + 0.05, middle ? "#ffffff" : picked ? "#a59fc9" : PURPLE_DARK, 11.5);
          }
        },
        { w: 3, h: 3.3 },
      );
    });
  w.bubble([hubX, hubY, 4.5 + hubZ], "$101 ✓", GREEN, "#ffffff", 0.95 * pop(t, 15.9), 1 - ease(t, 18.9, 19.2));

  const app = blockchain(w, {
    at: chain,
    z: chainZ,
    screen: appScreen(answered ? "$101" : "?", answered),
    done: answered,
    door: ease(t, 18.4, 19.1),
    bump: t < 6 ? Math.max(0, 1 - Math.abs((t % 3) - 1.75) * 3.2) : 0,
  });
  cableIn(w, chain, hubOut, app, ease(t, 18.5, 19.2), t);
  w.message(hubOut, app, 1, ease(t, 19.2, 20.7), "$101", GREEN, "#ffffff", 0.95);

  // Scene 1: the app asks, but the question can't get out
  if (t < 6) {
    const v = (t % 3) / 3;
    const out = ease(v, 0.12, 0.56);
    const left = chain[0] - 3.3;
    const x = lerp(lerp(app[0], left + 0.4, out), app[0] - 0.5, ease(v, 0.62, 0.85));
    const alpha = 1 - ease(v, 0.8, 0.95);
    w.bubble([x, chain[1], lerp(2.9, 1.5, out) + chainZ], "Price?", "#ffffff", BLUE_DARK, 0.85 * pop(v, 0.08, 0.12), alpha);
    w.offline([left, chain[1], 5.4 + chainZ], 1.15 * pop(t, 1.7), 1 - ease(t, 5.6, 6));
    w.callout("Smart contract", 562, 128, [app[0], chain[1] - 0.8, 3.4 + chainZ], BLUE_DARK, ease(t, 0.3, 0.9) * (1 - ease(t, 5.6, 6)));
  }

  w.label("Price websites", 80, 72, PURPLE_DARK);
  w.label("Node operators", 288, 364, TEAL_DARK, ease(t, 6.6, 7.2));
  w.label("Shared report", 366, 286, PURPLE_DARK, ease(t, 12.6, 13.2));
  w.label("Blockchain", 586, 384, BLUE_DARK);
}

/* ---------- Scene 5: Proof of Reserve ---------- */

function reserve(w: World, t: number) {
  const bank = w.ground(118, 232);
  const node = w.ground(312, 190);
  const chain = w.ground(520, 262);
  const bankZ = bob(t, 0);
  const nodeZ = bob(t, 1.4);
  const chainZ = bob(t, 2.6, 0.12);
  const fromBank: Point = [...bank, 1.8 + bankZ];
  const fromNode: Point = [...node, 1.4 + nodeZ];
  const nodeOut: Point = [node[0], node[1] - 1.5, 1.4 + nodeZ];
  const known = t > 5;

  w.lift(bankZ, () => {
    w.island(...bank, 5, "#ddd6ff", "#a99ce6");
    w.bank(bank[0] - 0.7, bank[1] - 0.7);
    w.coins(bank[0] + 1.8, bank[1] - 0.8, 4);
    w.coins(bank[0] + 1.7, bank[1] + 1.5, 3);
    w.coins(bank[0] - 0.7, bank[1] + 1.8, 5);
  });
  operator(w, node, nodeZ, operatorScreen(t, t > 3.4 ? "$10M" : null));
  const app = blockchain(w, { at: chain, z: chainZ, screen: appScreen(known ? "$10M" : "?", known, 16), done: known, door: 1 });

  w.addBack((c) => w.cable(c, fromNode, fromBank, CURVE, 1, CABLE, t, true));
  cableIn(w, chain, nodeOut, app, 1, t);
  w.message(fromNode, fromBank, CURVE, ease(t, 0.9, 2), "How much?", "#ffffff", "#3b2f8f", 0.8);
  w.message(fromBank, fromNode, CURVE, ease(t, 2.2, 3.5), "$10M", YELLOW, YELLOW_TEXT);
  w.message(nodeOut, app, 1, ease(t, 3.7, 5), "$10M", GREEN, "#ffffff");
  w.bubble([app[0], app[1], 3.4 + chainZ], "Backed ✓", GREEN, "#ffffff", 0.9 * pop(t, 5.05, 0.4));

  w.label("Real money in a bank", 116, 114, PURPLE_DARK);
  w.label("Chainlink", 312, 266, TEAL_DARK);
  w.callout("Digital coin", 566, 122, [app[0], app[1] - 0.8, 3.4 + chainZ], BLUE_DARK, 1 - ease(t, 4.8, 5));
  w.label("Blockchain", 580, 376, BLUE_DARK);
}

/* ---------- Scene 6: random numbers ---------- */

function randomNumber(w: World, t: number) {
  const node = w.ground(170, 226);
  const chain = w.ground(500, 262);
  const nodeZ = bob(t, 0.6);
  const chainZ = bob(t, 2.6, 0.12);
  const rolled = t > 3.3;
  const won = t > 4.95;
  // Three bounces, each lower than the last
  const roll = Math.min(1, Math.max(0, (t - 1.9) / 1.4));
  const bounce = Math.abs(Math.sin(roll * Math.PI * 3)) * 2.6 * (1 - roll);
  const from: Point = [node[0] + 1.2, node[1] - 2, 1.4 + nodeZ];

  w.lift(nodeZ, () => {
    w.island(...node, 5, "#c9f2e6", "#a99ce6");
    w.monitor(node[0] - 1.1, node[1] + 0.9, TEAL, operatorScreen(t, rolled ? "5" : null), { scale: 1.12 });
    w.die(node[0] + 1, node[1] - 1, bounce, 1.6);
  });
  const app = blockchain(w, { at: chain, z: chainZ, screen: appScreen(won ? "5" : "?", won, 24), done: won, door: 1 });
  cableIn(w, chain, from, app, 1, t);
  w.message(app, from, 1, ease(t, 0.7, 1.9), "Random number?", "#ffffff", BLUE_DARK, 0.8);
  w.message(from, app, 1, ease(t, 3.5, 4.95), "5 + proof", GREEN, "#ffffff");
  w.bubble([app[0], app[1], 3.4 + chainZ], "Fair ✓", GREEN, "#ffffff", 0.95 * pop(t, 5, 0.4));

  w.label("Chainlink", 170, 138, TEAL_DARK);
  w.callout("Game", 552, 122, [app[0], app[1] - 0.8, 3.4 + chainZ], BLUE_DARK, 1 - ease(t, 4.75, 4.95));
  w.label("Blockchain", 562, 376, BLUE_DARK);
}

/* ---------- Scene 7: moving things between blockchains ---------- */

function crossChain(w: World, t: number) {
  const a = w.ground(116, 268);
  const b = w.ground(524, 268);
  const node = w.ground(320, 176);
  const az = bob(t, 0, 0.12);
  const bz = bob(t, 2.6, 0.12);
  const nodeZ = bob(t, 1.4);
  const into: Point = [...node, 1.4 + nodeZ];
  const out: Point = [node[0], node[1] - 1.5, 1.4 + nodeZ];
  const sent = t > 1.2;
  const arrived = t > 4.7;

  const appA = blockchain(w, { at: a, z: az, size: 5.6, blocks: 3, color: "#e08a3c", screen: appScreen(sent ? "0" : "5", false, 22) });
  const appB = blockchain(w, { at: b, z: bz, size: 5.6, blocks: 3, screen: appScreen(arrived ? "5" : "0", arrived, 22), done: arrived, door: 1 });
  operator(w, node, nodeZ, operatorScreen(t, t > 2.8 && t < 3.4 ? "✓" : null));

  const fromA: Point = [appA[0], appA[1], 2.9 + az]; // the top of its screen
  w.addBack((c) => w.cable(c, fromA, into, 1, 1, CABLE, t, true));
  cableIn(w, b, out, appB, 1, t);
  w.message(fromA, into, 1, ease(t, 1.2, 2.8), "5 tokens", YELLOW, YELLOW_TEXT);
  w.message(out, appB, 1, ease(t, 3.2, 4.7), "5 tokens", YELLOW, YELLOW_TEXT);
  w.bubble([appB[0], appB[1], 3.2 + bz], "Arrived ✓", GREEN, "#ffffff", 0.9 * pop(t, 4.8, 0.4));

  w.label("Blockchain A", 96, 378, "#8a4b12");
  w.label("Chainlink", 320, 252, TEAL_DARK);
  w.label("Blockchain B", 550, 378, BLUE_DARK);
}

/* ---------- Scene 8: staking ---------- */

function staking(w: World, t: number) {
  const places = [w.ground(120, 262), w.ground(320, 212), w.ground(520, 262)];
  const FAILS = 1;
  places.forEach(([x, y], i) => {
    const failed = i === FAILS && t > 3;
    const z = bob(t, i * 1.6);
    const lost = i === FAILS ? ease(t, 3.7, 4.9) : 0;
    const added = Math.min(5, Math.max(0, Math.floor((t - 0.8 - i * 0.15) / 0.22)));
    const [sx, sy] = [x + 1.1, y - 1]; // the safe
    const a = 1.15;

    w.lift(z, () => {
      w.island(x, y, 5, failed ? "#ffdedb" : "#c9f2e6", "#a99ce6");
      w.monitor(x - 1, y + 1.1, failed ? RED : TEAL, operatorScreen(t, failed ? "Offline" : t > 2.4 ? "✓" : null, failed), { scale: 1.2 });
      w.add(sx + sy - 1.2, (c) => {
        w.glassWall(c, [sx - a, sy - a], [sx + a, sy - a], 2.2, PURPLE, 0.1);
        w.glassWall(c, [sx - a, sy - a], [sx - a, sy + a], 2.2, PURPLE, 0.1);
      });
      w.coins(sx, sy, lost > 0 ? 3 : added);
      w.add(sx + sy + 1.2, (c) => {
        w.glassWall(c, [sx - a, sy + a], [sx + a, sy + a], 2.2, PURPLE, 0.14);
        w.glassWall(c, [sx + a, sy - a], [sx + a, sy + a], 2.2, PURPLE, 0.08);
      });
      if (lost > 0 && lost < 1) {
        const [cx, cy, cz] = arc([sx, sy, 1.2], [sx + 3.4, sy + 1.4, -7], lost, 4);
        w.lift(cz, () => w.coins(cx, cy, 2));
      }
    });
    if (failed) w.bubble([sx, sy, 3 + z], "− LINK", RED, "#ffffff", 0.95 * pop(t, 3.8));
    else w.bubble([sx, sy, 3 + z], "LINK locked", PURPLE, "#ffffff", 0.8 * pop(t, 2.1 + i * 0.15), i === FAILS ? 1 - ease(t, 2.8, 3) : 1);
  });
  w.label("Node operators", 320, 96, TEAL_DARK);
}

/** What Chainlink does, in eight scenes. The words that go with them are in ../index.ts. */
export const drawChainlink: DrawFrame = (c, t, font) => {
  const w = new World(15.4, "#2f2470", font);
  w.clouds(t, 48, [
    { x: 420, y: 58, scale: 1.15, alpha: 0.55 },
    { x: 120, y: 372, scale: 1.2, alpha: 0.75 },
    { x: 700, y: 150, scale: 0.8, alpha: 0.55 },
    { x: 330, y: 300, scale: 0.95, alpha: 0.6 },
  ]);

  // Each part slides up into view while the one before it drops away.
  const parts = [
    { draw: priceFeed, start: 0, scenes: 4 },
    { draw: reserve, start: 4, scenes: 1 },
    { draw: randomNumber, start: 5, scenes: 1 },
    { draw: crossChain, start: 6, scenes: 1 },
    { draw: staking, start: 7, scenes: 1 },
  ];
  for (const { draw, start, scenes } of parts) {
    const local = t - start * SCENE_SECONDS;
    const length = scenes * SCENE_SECONDS;
    if (local < 0 || local > length + 0.6) continue;
    const enter = start === 0 ? 0 : HEIGHT * 1.1 * (1 - ease(local, 0, 0.8));
    const leave = HEIGHT * 1.1 * ease(local, length, length + 0.6);
    w.slide(enter + leave, () => draw(w, Math.min(local, length - 0.02)));
  }

  w.render(c, "#e9e6ff");
};
