import { clamp, ease, pop } from "../time";
import { disc, type World } from "../world";
import { BLUE, at, card, chainIsland, computer, lesson, link, network, person, record, say, send, sky, spot, tag, token, words, working } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, TEAL } from "./shared";

const HEDERA = "#5a5fd0";
const COLORS = ["#ff8a73", "#e0a020", "#6f9bff", TEAL];
/** Who hears from whom, in order. Each event links to the last event of both. */
const TALKS = [[0, 1], [2, 3], [1, 2], [3, 0], [0, 2], [2, 1], [1, 3], [3, 2], [0, 1]];

/** The hashgraph: one column per computer, one dot per event. `count` events are drawn. */
function graph(w: World, x: number, y: number, count: number, o: { done?: number; width?: number } = {}) {
  const { done = 0, width = 236 } = o;
  const height = 236;
  w.addTop((c) => {
    c.fillStyle = "#d3cbf7";
    c.beginPath();
    c.roundRect(x - width / 2, y - height / 2 + 5, width, height, 16);
    c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.roundRect(x - width / 2, y - height / 2, width, height, 16);
    c.fill();
    const px = (i: number) => x - width / 2 + (width / 4) * (i + 0.5);
    const py = (row: number) => y + height / 2 - 40 - row * 20;
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = "#e3def9";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(px(i), py(0));
      c.lineTo(px(i), y - height / 2 + 16);
      c.stroke();
      w.text(c, "ABCD"[i], px(i), y + height / 2 - 12, COLORS[i], 16);
    }
    const last = [0, 0, 0, 0];
    const dots: [number, number, number][] = [0, 1, 2, 3].map((i) => [i, 0, 1]);
    TALKS.forEach(([to, from], k) => {
      const v = clamp(count - k);
      if (v <= 0) return;
      const row = k + 1;
      c.strokeStyle = "#a99cf5";
      c.lineWidth = 3.2;
      for (const parent of [to, from]) {
        c.beginPath();
        c.moveTo(px(parent), py(last[parent]));
        c.lineTo(px(parent) + (px(to) - px(parent)) * v, py(last[parent]) + (py(row) - py(last[parent])) * v);
        c.stroke();
      }
      dots.push([to, row, v]);
      if (v === 1) last[to] = row;
    });
    for (const [i, row, v] of dots) disc(c, px(i), py(row), 8 * v, row < done ? GREEN : COLORS[i]);
  });
}

function hashgraph(w: World, t: number) {
  const chain = spot(w, t, 140, 226);
  chainIsland(w, chain, "Blockchain: one line", { size: 6.6, color: BLUE, blocks: 4, dy: 118 });
  graph(w, 458, 186, ease(t, 0.8, 4.6) * 9);
  w.label("Hashgraph: a web", 458, 346, PURPLE_DARK);
}

function gossip(w: World, t: number) {
  const steps: [number, number, number][] = [[0, 1, 0.8], [0, 2, 2.1], [1, 4, 2.1], [2, 3, 3.4]]; // from, to, start
  const heard = (i: number) => (i === 0 ? 0.3 : steps.find(([, to]) => to === i)![2] + 1.1);
  const spots = network(w, t, { screen: (i) => record(t > heard(i) ? 4 : 1, t > heard(i) ? GREEN : "#cfc8f3"), color: (i) => (t > heard(i) ? GREEN : HEDERA) });
  steps.forEach(([a, b, start]) => send(w, spots[a], spots[b], t, start, start + 1.1, "News", "gold", { h: 1 }));
  spots.forEach((s, i) => say(w, s, t, heard(i), "I know ✓", "good", { h: 3.9, scale: 0.8 }));
}

function gossipAboutGossip(w: World, t: number) {
  const a = spot(w, t, 118, 130);
  const b = spot(w, t, 118, 298, 1);
  link(w, a, b, t, { h: 0.2 });
  computer(w, a, COLORS[0], record(4, GREEN), { top: "#c9f2e6" });
  computer(w, b, COLORS[1], record(4, GREEN), { top: "#c9f2e6" });
  w.label("A", 46, 126, COLORS[0]);
  w.label("B", 46, 294, COLORS[1]);
  send(w, a, b, t, 0.4, 1.9, "News + who I met", "main", { h: 0.2 });
  send(w, b, a, t, 2.6, 4.1, "News + who I met", "main", { h: 0.2 });
  graph(w, 440, 186, ease(t, 0.6, 4.8) * 9);
  w.label("Every computer has this map", 440, 346, PURPLE_DARK);
}

function virtualVoting(w: World, t: number) {
  graph(w, 164, 172, 9, { done: ease(t, 1, 3) * 6 });
  const nodes = [spot(w, t, 400, 146), spot(w, t, 556, 194, 1), spot(w, t, 410, 304, 2)];
  nodes.forEach((s, i) => {
    computer(w, s, HEDERA, t > 3 ? words("✓", GREEN, "#ffffff", 26) : working(t), { scale: 1.5, island: 3.6, top: "#c9f2e6" });
    say(w, s, t, 0.8, "Looks at the map", "ask", { h: 4.2, until: 2.7, scale: 0.75 });
    say(w, s, t, 3 + i * 0.15, "Same result ✓", "good", { h: 4.2 });
  });
  w.label("Votes sent: 0", 164, 326, PURPLE, ease(t, 1.4, 1.8));
}

function order(w: World, t: number) {
  const people = [spot(w, t, 92, 116), spot(w, t, 92, 216, 1), spot(w, t, 92, 316, 2)];
  const center = spot(w, t, 306, 236, 3);
  people.forEach((s) => link(w, s, center, t));
  people.forEach((s, i) => {
    person(w, s, i);
    send(w, s, center, t, [0.8, 0.4, 1.2][i], [2.2, 1.8, 2.6][i], ["Ana pays", "Ben pays", "Carla pays"][i], "gold", { scale: 0.75 });
  });
  computer(w, center, HEDERA, record(4, GREEN), { scale: 2, island: 4.8, top: "#d9dcff" });
  tag(w, center, "Hedera", undefined, 98);
  card(w, 520, 150, 210, "Order", ["1. Ben  9:00:01", "2. Ana  9:00:02", "3. Carla  9:00:03"].map((text, i) => ({ text: t > 2.2 + i * 0.4 ? text : "", color: t > 4 ? GREEN : undefined })), { rows: 3 });
  w.bubble(sky(w, 520, 262), "Final ✓", GREEN, "#ffffff", pop(t, 4, 0.4));
}

function fixedFees(w: World, t: number) {
  const ana = spot(w, t, 110, 262);
  const chain = spot(w, t, 366, 268, 1);
  const higher = t > 3;
  link(w, ana, chain, t);
  person(w, ana, 0, "Ana");
  computer(w, chain, HEDERA, record(4, GREEN), { scale: 1.9, island: 4.6, top: "#d9dcff" });
  tag(w, chain, "Hedera", undefined, 94);
  send(w, ana, chain, t, 0.7, 2.1, "0.002 HBAR", "gold");
  send(w, ana, chain, t, 3.6, 5, "0.001 HBAR", "gold");
  card(w, 170, 84, 240, "Price of HBAR", [{ text: higher ? "$0.10" : "$0.05", color: higher ? GREEN : undefined }]);
  card(w, 480, 84, 240, "Cost of a payment", [{ text: "$0.0001", color: PURPLE_DARK }]);
}

function council(w: World, t: number) {
  const center = spot(w, t, 320, 232);
  const members = [[96, 132], [544, 132], [96, 290], [544, 290]].map(([x, y], i) => spot(w, t, x, y, i * 1.4));
  members.forEach((s) => link(w, s, center, t));
  members.forEach((s, i) => {
    computer(w, s, COLORS[i], record(4, COLORS[i]), { scale: 1.4, island: 3.4 });
    tag(w, s, ["Telecom company", "Law firm", "Retailer", "University"][i]);
    send(w, s, center, t, 0.5 + i * 0.35, 2 + i * 0.35, "1 vote", "teal");
  });
  computer(w, center, HEDERA, t > 3.2 ? words("✓", GREEN, "#ffffff", 26) : working(t), { scale: 2.1, island: 5, top: "#d9dcff" });
  tag(w, center, "Hedera", undefined, 102);
  say(w, center, t, 3.4, "Decided together", "good", { h: 6 });
}

function tokenService(w: World, t: number) {
  const ana = spot(w, t, 110, 256);
  const chain = spot(w, t, 390, 246, 1);
  link(w, ana, chain, t);
  person(w, ana, 0, "Ana");
  computer(w, chain, HEDERA, t > 1.8 && t < 2.8 ? working(t) : record(4, GREEN), { scale: 2.1, island: 5, top: "#d9dcff" });
  tag(w, chain, "Hedera Token Service", undefined, 104);
  send(w, ana, chain, t, 0.4, 1.8, "Make a token", "ask");
  const places = [at(chain, 6.6), sky(w, 520, 150), sky(w, 560, 224)];
  places.forEach((p, i) => token(w, p, "ANA", "#e0559a", 1.15 * pop(t, 2.9 + i * 0.25)));
  say(w, ana, t, 3.8, "No program to write", "good");
}

/** What Hedera does. The words are in ../index.ts. */
export const drawHedera = lesson(hashgraph, gossip, gossipAboutGossip, virtualVoting, order, fixedFees, council, tokenService);
