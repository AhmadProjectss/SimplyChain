import { arc, ease, pop } from "../time";
import type { World } from "../world";
import { BLUE, ORANGE, at, blockBox, chainIsland, icon, lesson, link, person, say, send, spot, tag, token, waitingBox } from "./props";
import { PURPLE, PURPLE_DARK, TEAL, TEAL_DARK } from "./shared";

function layerOne(w: World, t: number) {
  const list = [["Bitcoin", ORANGE, 126, 246], ["Ethereum", BLUE, 320, 190], ["Solana", "#8a63d2", 514, 246]] as const;
  list.forEach(([name, color, x, y], i) => {
    const s = spot(w, t, x, y, i * 1.6);
    chainIsland(w, s, name, { color, size: 6 });
    say(w, s, t, 0.7 + i * 0.6, "Layer 1", "main", { h: 3.4, scale: 0.95 });
  });
}

function limitedSpace(w: World, t: number) {
  const pool = spot(w, t, 160, 226);
  const chain = spot(w, t, 480, 236, 2);
  link(w, pool, chain, t, { h: 2 });
  waitingBox(w, pool, 3 + Math.floor(ease(t, 0.3, 3) * 6), t);
  chainIsland(w, chain, "Layer 1", { size: 6 });
  for (const i of [0, 1, 2]) send(w, pool, chain, t, 0.4 + i * 1.5, 1.9 + i * 1.5, "Transaction", "gold", { h: 2 });
  say(w, pool, t, 2, "Slow", "ask", { h: 5.6, until: 3.6, scale: 1 });
  say(w, pool, t, 3.8, "Expensive", "bad", { h: 5.6, scale: 1 });
  tag(w, pool, "Waiting", undefined, 126);
}

function layerTwo(w: World, t: number) {
  const base = spot(w, t, 390, 290);
  const top = spot(w, t, 390, 134, 1.4, 14 * (1 - ease(t, 0.5, 1.5)));
  const people = [spot(w, t, 110, 120, 2), spot(w, t, 110, 256, 3)];
  const ready = ease(t, 1.5, 1.9);
  link(w, top, base, t, { h: 0, v: ready });
  people.forEach((s, i) => {
    link(w, s, top, t, { v: ready });
    person(w, s, i);
    send(w, s, top, t, 2.1 + i * 0.4, 3.4 + i * 0.4, "Transaction", "gold");
  });
  chainIsland(w, base, "", { size: 7 });
  chainIsland(w, top, "", { size: 5, color: TEAL });
  w.label("Layer 2", 510, 140, TEAL_DARK, ease(t, 1, 1.5));
  w.label("Layer 1", 540, 300, "#3f55a8");
  say(w, top, t, 3.9, "Handled here ✓", "good", { h: 2.8 });
}

function rollups(w: World, t: number) {
  const roll = spot(w, t, 170, 220);
  const chain = spot(w, t, 490, 240, 2);
  link(w, roll, chain, t, { h: 2 });
  blockBox(w, roll, [0, 1, 2].map((i) => ease(t, 0.5 + i * 0.5, 0.9 + i * 0.5)), ease(t, 2.1, 2.6));
  chainIsland(w, chain, "Layer 1", { size: 6 });
  tag(w, roll, "Layer 2 rollup", TEAL_DARK, 126);
  say(w, roll, t, 0.5, "Many transactions", "gold", { h: 5.4, until: 2.2 });
  say(w, roll, t, 2.6, "One bundle", "main", { h: 5.4 });
  send(w, roll, chain, t, 3, 4.5, "Bundle", "main", { h: 2, scale: 1 });
  say(w, chain, t, 4.5, "Saved ✓", "good", { h: 3.4 });
}

function lowerFees(w: World, t: number) {
  const alone = spot(w, t, 150, 250);
  const shared = [[352, 206], [462, 296], [570, 206]].map(([x, y], i) => spot(w, t, x, y, i + 2));
  const count = (start: number, most: number) => Math.max(0, Math.min(most, Math.floor((t - start) / 0.12)));
  w.lift(alone.z, () => {
    w.island(...alone.g, 4.6, "#cfd9fb", "#a99ce6");
    w.coins(...alone.g, count(0.4, 9));
  });
  shared.forEach((s, i) =>
    w.lift(s.z, () => {
      w.island(...s.g, 3.4, "#c9f2e6", "#a99ce6");
      w.coins(...s.g, count(2 + i * 0.3, 2));
    }),
  );
  say(w, alone, t, 1.6, "Whole fee", "bad", { h: 4.6, scale: 0.95 });
  shared.forEach((s, i) => say(w, s, t, 3 + i * 0.3, "Small share", "good", { h: 2.2 }));
  w.label("Layer 1", 150, 348, "#3f55a8");
  w.label("Layer 2", 462, 382, TEAL_DARK);
}

function bridges(w: World, t: number) {
  const one = spot(w, t, 130, 262);
  const two = spot(w, t, 510, 262, 2);
  const [a, b] = [at(one, 1.6), at(two, 1.6)];
  const height = 6;
  w.addBack((c) => {
    const curve = Array.from({ length: 25 }, (_, i) => arc(a, b, i / 24, height));
    w.line(c, curve, "#ffffff", 20);
    w.line(c, curve, PURPLE, 14);
    w.line(c, curve, "#c9c1fa", 7);
  });
  chainIsland(w, one, "Layer 1");
  chainIsland(w, two, "Layer 2", { color: TEAL });
  const v = ease(t, 0.7, 3);
  token(w, arc(at(one, 3), at(two, 3), v, height), "ETH", BLUE, 1.15);
  w.label("Bridge", 320, 232, PURPLE_DARK);
  say(w, two, t, 3, "Arrived ✓", "good", { h: 4.8 });
  const middle = arc(a, b, 0.5, height);
  icon(w, middle, "open", "#e5484d", pop(t, 3.9));
  w.bubble([middle[0], middle[1], middle[2] + 1.8], "Bridges can be hacked", "#e5484d", "#ffffff", 0.9 * pop(t, 4.2));
}

export const drawLayers = lesson(layerOne, limitedSpace, layerTwo, rollups, lowerFees, bridges);
