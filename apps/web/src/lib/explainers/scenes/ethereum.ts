import { arc, ease, pop, type Point } from "../time";
import type { World } from "../world";
import { BLUE, at, blockBox, card, chainIsland, chainRow, code, computer, icon, lesson, link, network, person, phone, balance, record, say, send, spot, tag, token, words, working, type Spot } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, RED, TEAL, TEAL_DARK } from "./shared";

const INK = "#3f55a8";
const PALE = "#cfd9fb";

function worldComputer(w: World, t: number) {
  const main = spot(w, t, 320, 256);
  const people = [[92, 142], [548, 142], [92, 304], [548, 304]].map(([x, y], i) => spot(w, t, x, y, i * 1.5));
  const uses = ["Pay", "Trade", "Play", "Save"];
  people.forEach((s) => link(w, s, main, t));
  people.forEach((s, i) => {
    person(w, s, i);
    send(w, s, main, t, 0.8 + i * 0.5, 2.2 + i * 0.5, uses[i], "gold");
  });
  computer(w, main, BLUE, t > 2.2 ? working(t) : code(), { scale: 2.5, island: 5.6, top: PALE });
  tag(w, main, "Ethereum", INK, 114);
  say(w, main, t, 4, "Open to everyone", "main", { h: 6.8, scale: 1 });
}

function evm(w: World, t: number) {
  const WRONG = 3;
  const spots = network(w, t, {
    screen: (i) => (t < 1.4 ? code() : t < 2.8 ? working(t) : words(i === WRONG ? "9" : "7", i === WRONG ? RED : PURPLE_DARK, "#ffffff", 26)),
    color: (i) => (i === WRONG && t > 3.8 ? RED : BLUE),
  });
  spots.forEach((s, i) => {
    say(w, s, t, 0.3, "Same program", "ask", { h: 3.9, until: 2.6, scale: 0.72 });
    if (i !== WRONG) say(w, s, t, 3 + i * 0.12, "Result: 7 ✓", "good", { h: 3.9, scale: 0.8 });
    else {
      say(w, s, t, 3, "Result: 9", "ask", { h: 3.9, scale: 0.8, until: 3.8 });
      say(w, s, t, 4, "Ignored ✕", "bad", { h: 3.9 });
    }
  });
}

const TOKENS = [["LINK", "#2f62d9", 512, 116], ["UNI", "#e0559a", 548, 220], ["AAVE", "#8a63d2", 512, 322]] as const;

function erc20(w: World, t: number) {
  const wallet = spot(w, t, 126, 266);
  phone(w, wallet, balance(String(TOKENS.filter((_, i) => t > 2.5 + i * 0.7).length)));
  tag(w, wallet, "Any wallet");
  card(w, 344, 84, 250, "The shared rules", [{ text: "Send · Receive · Balance" }], { scale: pop(t, 0.3) });
  TOKENS.forEach(([name, color, x, y], i) => {
    const s = spot(w, t, x, y, i * 1.6);
    w.lift(s.z, () => w.island(...s.g, 3, PALE, "#b9aef0"));
    const place = (i - 1) * 1.55;
    const above: Point = [wallet.g[0] + place, wallet.g[1] - place, 5.7 + wallet.z];
    token(w, arc(at(s, 1.9), above, ease(t, 1 + i * 0.7, 2.5 + i * 0.7), 2), name, color, 1.15 * pop(t, 0.2 + i * 0.2));
  });
  w.bubble([...wallet.g, 7.6 + wallet.z], "All of them fit ✓", GREEN, "#ffffff", 0.9 * pop(t, 4.2, 0.4));
}

function defi(w: World, t: number) {
  const ana = spot(w, t, 106, 280);
  const trade = spot(w, t, 326, 122, 1);
  const lend = spot(w, t, 532, 288, 2);
  const roads: [Spot, Spot][] = [[ana, trade], [trade, lend], [lend, ana]];
  roads.forEach(([a, b]) => link(w, a, b, t, { h: 0.6 }));
  person(w, ana, 0, "Ana");
  computer(w, trade, "#6f9bff", words("$", PURPLE_DARK, "#ffffff", 24), { scale: 1.6, island: 3.8 });
  computer(w, lend, "#ff8a73", words("%", PURPLE_DARK, "#ffffff", 24), { scale: 1.6, island: 3.8 });
  tag(w, trade, "Trading app", undefined, 84);
  tag(w, lend, "Lending app", undefined, 84);
  send(w, ana, trade, t, 0.5, 1.8, "1 ETH", "gold", { h: 0.6 });
  say(w, trade, t, 1.8, "Swapped ✓", "good", { h: 4.4, until: 3 });
  send(w, trade, lend, t, 2.4, 3.7, "3,000 USDC", "teal", { h: 0.6 });
  say(w, lend, t, 3.7, "Lent out ✓", "good", { h: 4.4 });
  send(w, lend, ana, t, 4.1, 5.4, "Interest", "gold", { h: 0.6 });
}

function slots(w: World, t: number) {
  const arrive = (i: number) => 0.2 + i * 1.25;
  const tops = chainRow(w, t, {
    from: [92, 150],
    step: [150, 46],
    size: 2.7,
    shown: (i) => ease(t, arrive(i), arrive(i) + 0.6),
    linked: (i) => ease(t, arrive(i) + 0.6, arrive(i) + 0.9),
    color: () => BLUE,
  });
  tops.forEach((p, i) => {
    w.bubble(p, `${i * 12} s`, i === 3 ? GREEN : "#ffffff", i === 3 ? "#ffffff" : INK, 0.95 * pop(t, arrive(i) + 0.6, 0.35));
    w.label(`Validator ${"ABCD"[i]}`, 92 + i * 150, 246 + i * 46, TEAL_DARK, ease(t, arrive(i) + 0.5, arrive(i) + 0.8));
  });
  w.label("A different validator each time", 456, 84, PURPLE_DARK, ease(t, 2.6, 3));
}

function finality(w: World, t: number) {
  const block = spot(w, t, 330, 236, 1);
  const attacker = spot(w, t, 546, 288, 2);
  const voters = [spot(w, t, 96, 216), spot(w, t, 130, 316, 2)];
  const votes = ease(t, 1.2, 3.1) * 0.8;
  const final = votes > 0.667;
  voters.forEach((s, i) => {
    link(w, s, block, t);
    computer(w, s, TEAL, record(4, TEAL), { top: "#c9f2e6" });
    for (const j of [0, 1]) send(w, s, block, t, 0.4 + i * 0.3 + j * 0.9, 1.5 + i * 0.3 + j * 0.9, "Vote", "teal");
  });
  link(w, block, attacker, t);
  blockBox(w, block, [1, 1, 1], 1);
  icon(w, at(block, 5.2), final ? "locked" : "open", final ? GREEN : PURPLE, 1.1);
  computer(w, attacker, RED, code());
  tag(w, attacker, "Attacker", "#b3261e");
  card(w, 140, 78, 230, "Votes from staked ETH", [{ text: "" }]);
  w.addTop((c) => {
    c.beginPath();
    c.fillStyle = "#e3def9";
    c.roundRect(50, 82, 180, 12, 6);
    c.fill();
    c.beginPath();
    c.fillStyle = final ? GREEN : TEAL;
    c.roundRect(50, 82, Math.max(12, 180 * votes), 12, 6);
    c.fill();
    c.fillStyle = PURPLE_DARK; // the two-thirds mark
    c.fillRect(169, 78, 2.5, 20);
  });
  w.bubble(at(block, 7), "Final ✓", GREEN, "#ffffff", pop(t, 2.9, 0.4));
  send(w, attacker, block, t, 3.3, 4.4, "Undo it", "ask");
  say(w, attacker, t, 4.5, "− ETH", "bad", { scale: 1 });
}

/** A small fire. `size` 0–1. */
function fire(w: World, p: Point, size: number, t: number) {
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

function burnedFees(w: World, t: number) {
  const ana = spot(w, t, 104, 250);
  const chain = spot(w, t, 312, 226, 1);
  const validator = spot(w, t, 534, 122, 2);
  const burn = spot(w, t, 534, 330, 3);
  link(w, ana, chain, t);
  link(w, chain, validator, t);
  link(w, chain, burn, t, { h: 0.6 });
  person(w, ana, 0, "Ana");
  chainIsland(w, chain, "Ethereum");
  computer(w, validator, TEAL, record(4, TEAL), { top: "#c9f2e6" });
  tag(w, validator, "Validator", TEAL_DARK);
  w.lift(burn.z, () => w.island(...burn.g, 3.6, "#ffe3d3", "#b9aef0"));
  fire(w, at(burn, 0.1), 0.62 + 0.38 * ease(t, 3.4, 3.8) * (1 - ease(t, 4.6, 5.4)), t);
  send(w, ana, chain, t, 0.5, 1.8, "Fee: 10", "gold");
  send(w, chain, burn, t, 2.1, 3.5, "Base fee: 8", "ask", { h: 0.6 });
  send(w, chain, validator, t, 2.3, 3.7, "Tip: 2", "teal");
  say(w, validator, t, 3.7, "+ 2", "good");
  w.bubble(at(burn, 4), "Gone for good", RED, "#ffffff", 0.85 * pop(t, 3.7, 0.4));
}

function blobs(w: World, t: number) {
  const chain = spot(w, t, 420, 262, 1);
  const layers = [spot(w, t, 118, 108, 2), spot(w, t, 118, 300, 3)];
  const arrive = [2.1, 2.7];
  const gone = ease(t, 4.3, 5);
  layers.forEach((s, i) => {
    link(w, s, chain, t);
    chainIsland(w, s, i ? "Base" : "Arbitrum", { size: 4.4, color: TEAL });
    send(w, s, chain, t, arrive[i] - 1.4, arrive[i], "Many payments", "teal");
  });
  chainIsland(w, chain, "Ethereum", { size: 7 });
  // Blobs hang next to the blocks for a while, then disappear
  arrive.forEach((start, i) => blob(w, at(chain, 4.4), (i ? 1 : -1) * 34, pop(t, start) * (1 - gone)));
  w.bubble(at(chain, 6.4), "Blobs: cheap space", PURPLE, "#ffffff", 0.95 * pop(t, 2.9, 0.4), 1 - ease(t, 4.2, 4.4));
  w.bubble(at(chain, 4.2), "Removed after about 18 days", "#ffffff", "#3b2f8f", 0.85 * pop(t, 4.7, 0.4));
}

/** A blob of data: a soft round shape with a few lines in it. */
function blob(w: World, p: Point, shift: number, scale: number) {
  if (scale <= 0) return;
  w.addTop((c) => {
    const [x, y] = w.project(p);
    c.translate(x + shift, y);
    c.scale(scale, scale);
    c.fillStyle = "#7fd8c4";
    c.beginPath();
    c.moveTo(-24, 2);
    c.bezierCurveTo(-28, -22, -6, -26, 6, -20);
    c.bezierCurveTo(26, -20, 30, 2, 20, 12);
    c.bezierCurveTo(12, 24, -20, 22, -24, 2);
    c.fill();
    c.fillStyle = "#ffffff";
    for (const [dy, width] of [[-9, 24], [-1, 30], [7, 20]]) c.fillRect(-14, dy, width, 3.6);
  });
}

/** What Ethereum does. The words are in ../index.ts. */
export const drawEthereum = lesson(worldComputer, evm, erc20, defi, slots, finality, burnedFees, blobs);
