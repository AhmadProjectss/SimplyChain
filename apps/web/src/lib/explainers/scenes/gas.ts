import { ease, lerp, pop } from "../time";
import type { World } from "../world";
import { BLUE, at, balance, blockBox, card, chainIsland, computer, lesson, link, person, phone, record, say, send, spot, tag, token, waitingBox, working } from "./props";
import { GREEN, TEAL, TEAL_DARK } from "./shared";

const NETWORK = [[390, 134], [534, 210], [390, 290]];

function gas(w: World, t: number) {
  const ana = spot(w, t, 112, 250);
  const spots = NETWORK.map(([x, y], i) => spot(w, t, x, y, i * 1.6 + 1));
  const done = t > 4.2;
  spots.forEach((s, i) => {
    link(w, ana, s, t);
    computer(w, s, done ? GREEN : TEAL, done ? record(4) : t > 1.8 + i * 0.4 ? working(t + i) : record(3, "#cfc8f3"), { scale: 1.4, island: 3.4, top: "#c9f2e6" });
    send(w, ana, s, t, 0.5 + i * 0.4, 1.8 + i * 0.4, "Payment + gas", "gold", { scale: 0.75 });
    say(w, s, t, 1.9 + i * 0.4, "Working…", "ask", { h: 3.9, until: 4.1 });
    say(w, s, t, 4.2 + i * 0.15, "Done ✓", "good", { h: 3.9 });
  });
  person(w, ana, 0, "Ana");
  say(w, ana, t, 4.6, "− gas", "bad");
}

function moreWork(w: World, t: number) {
  const [left, right] = [spot(w, t, 180, 262), spot(w, t, 460, 262, 2)];
  const count = (s: number, most: number, to: number) => Math.floor(lerp(0, most, ease(t, s, to)));
  for (const s of [left, right]) w.lift(s.z, () => w.island(...s.g, 4.6, "#d9d2ff", "#9d8fe6"));
  w.lift(left.z, () => w.coins(...left.g, count(0.5, 2, 1.4)));
  w.lift(right.z, () => w.coins(...right.g, count(1.8, 12, 4)));
  say(w, left, t, 1.6, "Little gas", "good", { h: 2.4, scale: 0.95 });
  say(w, right, t, 4, "More gas", "gold", { h: 5.6, scale: 0.95 });
  tag(w, left, "Simple payment", undefined, 92);
  tag(w, right, "Using an app", undefined, 92);
}

function busy(w: World, t: number) {
  const pool = spot(w, t, 160, 226);
  const block = spot(w, t, 476, 226, 2);
  link(w, pool, block, t, { h: 2.4 });
  waitingBox(w, pool, 1 + Math.floor(ease(t, 0.4, 4) * 8), t);
  blockBox(w, block, [0, 1, 2].map((i) => ease(t, 0.8 + i * 0.7, 1.2 + i * 0.7)), 0);
  say(w, block, t, 2.7, "Block is full", "main", { h: 5.2 });
  say(w, pool, t, 0.4, "Fee: 1", "good", { h: 5.6, until: 2 });
  say(w, pool, t, 2.2, "Fee: 3", "gold", { h: 5.6, until: 3.6, scale: 1 });
  say(w, pool, t, 3.8, "Fee: 8", "bad", { h: 5.6, scale: 1.15 });
  tag(w, pool, "Many people waiting", undefined, 126);
  tag(w, block, "Limited space", undefined, 126);
}

function tips(w: World, t: number) {
  const people = [[216, 120], [120, 220], [216, 332]].map(([x, y], i) => spot(w, t, x, y, i * 1.5));
  const validator = spot(w, t, 500, 236, 2);
  const labels = ["Tip: 1", "Tip: 5", "No tip"];
  people.forEach((s) => link(w, s, validator, t));
  people.forEach((s, i) => {
    person(w, s, i);
    say(w, s, t, 0.4 + i * 0.3, labels[i], i === 1 ? "gold" : "ask", { until: i === 1 ? 2 : i === 0 ? 3.9 : 99 });
  });
  computer(w, validator, TEAL, record(t > 5 ? 4 : t > 3.4 ? 3 : 2), { scale: 2, island: 4.6, top: "#c9f2e6" });
  tag(w, validator, "Validator", TEAL_DARK, 96);
  send(w, people[1], validator, t, 2, 3.4, "Tip: 5", "gold");
  say(w, validator, t, 3.4, "First ✓", "good", { h: 5.4, until: 4.9 });
  send(w, people[0], validator, t, 3.9, 5, "Tip: 1", "ask");
  say(w, validator, t, 5.1, "Second ✓", "good", { h: 5.4 });
}

function paidInCoin(w: World, t: number) {
  const you = spot(w, t, 130, 262);
  const chain = spot(w, t, 490, 246, 2);
  link(w, you, chain, t);
  phone(w, you, balance("5"));
  tag(w, you, "Your wallet");
  chainIsland(w, chain, "Ethereum", { size: 6 });
  token(w, at(you, 5.8), "LINK", "#2f62d9", 1.1);
  token(w, [at(you)[0] + 2.4, at(you)[1] - 2.4, 5.8 + you.z], "ETH", BLUE, 1.1 * pop(t, 3));
  send(w, you, chain, t, 0.5, 1.8, "Send LINK", "ask");
  say(w, chain, t, 1.8, "Needs ETH for gas ✕", "bad", { h: 3.4, until: 3.2 });
  send(w, you, chain, t, 3.5, 4.8, "LINK + gas in ETH", "gold");
  say(w, chain, t, 4.8, "Sent ✓", "good", { h: 3.4 });
}

function failed(w: World, t: number) {
  const ana = spot(w, t, 112, 262);
  const network = spot(w, t, 340, 250, 2);
  const broke = t > 3.2;
  link(w, ana, network, t);
  person(w, ana, 0, "Ana");
  computer(w, network, broke ? "#e5484d" : TEAL, t > 2 ? (broke ? record(3, "#e5484d") : working(t)) : record(3, "#cfc8f3"), { scale: 2, island: 4.6, top: "#c9f2e6" });
  tag(w, network, "Network", TEAL_DARK, 96);
  send(w, ana, network, t, 0.6, 2, "Swap + gas", "gold");
  say(w, network, t, 2.1, "Working…", "ask", { h: 5.4, until: 3.1 });
  say(w, network, t, 3.2, "Failed ✕", "bad", { h: 5.4 });
  const lines = [{ text: "Swap: cancelled", color: "#b3261e" }, { text: "Gas: still paid" }].filter((_, i) => t > 4 + i * 0.5);
  card(w, 516, 122, 190, "Receipt", lines, { rows: 2, scale: pop(t, 3.7) });
  say(w, ana, t, 4.6, "− gas", "bad");
}

export const drawGas = lesson(gas, moreWork, busy, tips, paidInCoin, failed);
