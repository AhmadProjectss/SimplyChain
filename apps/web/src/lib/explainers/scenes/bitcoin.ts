import { arc, ease, lerp, pop, type Point } from "../time";
import { disc, type World } from "../world";
import { ORANGE, at, balance, card, chainIsland, chainRow, computer, lesson, link, network, person, phone, record, say, send, sky, spot, tag, token, working } from "./props";
import { GREEN, PURPLE_DARK, RED, TEAL_DARK, YELLOW, YELLOW_TEXT } from "./shared";

const BROWN = "#8f5520";
const MINER_TOP = "#ffe9d3";

function peerToPeer(w: World, t: number) {
  const ana = spot(w, t, 110, 262);
  const ben = spot(w, t, 530, 262, 2);
  // The bank drops out of the sky, then the money goes straight across
  const bank = spot(w, t, 320, 236, 1, -22 * ease(t, 1, 1.9));
  if (t < 1.9)
    w.lift(bank.z, () => {
      w.island(...bank.g, 5, "#d9d2ff", "#9d8fe6");
      w.bank(...bank.g);
    });
  say(w, bank, t, 0.2, "Not needed", "ask", { h: 4.4, until: 1.2 });
  link(w, ana, ben, t, { v: ease(t, 1.7, 2.3) });
  person(w, ana, 0, "Ana");
  person(w, ben, 2, "Ben");
  send(w, ana, ben, t, 2.4, 4.3, "0.5 BTC", "gold", { scale: 1 });
  say(w, ben, t, 4.3, "+ 0.5 BTC", "good");
  w.label("No bank in the middle", 320, 300, PURPLE_DARK, ease(t, 2.4, 2.9));
}

function utxo(w: World, t: number) {
  const ana = spot(w, t, 116, 270);
  const ben = spot(w, t, 524, 270, 2);
  const middle = sky(w, 320, 222);
  const above = (s: typeof ana, shift: number): Point => [s.g[0] + shift, s.g[1] - shift, 5.2 + s.z];
  phone(w, ana, balance(t < 2 ? "7" : t < 4.6 ? "2" : "4"));
  phone(w, ben, balance(t < 4.6 ? "0" : "3"));
  tag(w, ana, "Ana’s wallet");
  tag(w, ben, "Ben’s wallet");
  const lines = ["Spend: 5", "To Ben: 3", "Back to Ana: 2"].filter((_, i) => t > 1.9 + i * 0.5);
  card(w, 320, 104, 200, "Transaction", lines.map((text) => ({ text })), { rows: 3, scale: pop(t, 0.4) });
  token(w, above(ana, -0.95), "2", ORANGE, 1.1);
  // The 5 goes in whole. Two new pieces come out.
  if (t < 3.2) token(w, arc(above(ana, 0.95), middle, ease(t, 0.8, 1.9), 1), "5", ORANGE, 1.25 * (1 - ease(t, 2.9, 3.2)));
  else {
    const v = ease(t, 3.3, 4.6);
    token(w, arc(middle, above(ben, 0), v, 1), "3", ORANGE, 1.15);
    token(w, arc(middle, above(ana, 0.95), v, 1), "2", ORANGE, 1.1);
  }
  w.bubble([ana.g[0], ana.g[1], 7.2 + ana.z], "Change", GREEN, "#ffffff", 0.85 * pop(t, 4.7, 0.4));
}

const MISSES = ["9f3a…", "c07e…", "51bd…", "e8a2…", "2c94…", "b16f…", "7d05…"];

function proofOfWork(w: World, t: number) {
  const found = t > 3;
  [[116, 284], [320, 262], [524, 284]].forEach(([x, y], i) => {
    const s = spot(w, t, x, y, i * 1.5);
    const winner = i === 1;
    const won = winner && found;
    computer(w, s, won ? GREEN : ORANGE, found ? record(4, won ? GREEN : ORANGE) : working(t + i * 0.7), { scale: winner ? 1.9 : 1.4, island: winner ? 4.4 : 3.4, top: MINER_TOP });
    const h = winner ? 5.1 : 3.9;
    const miss = MISSES[(Math.floor(t / 0.3) + i * 2) % MISSES.length];
    if (!found) w.bubble(at(s, h), `${miss} ✕`, "#ffffff", "#7a6fb0", 0.85 * pop(t, 0.3));
    else if (winner) say(w, s, t, 3, "0000…5d ✓", "good", { h, scale: 1.05 });
    else say(w, s, t, 4 + i * 0.1, "Checked ✓", "teal", { h });
    tag(w, s, "Miner", BROWN, winner ? 94 : 76);
  });
  card(w, 320, 72, 270, "Find a hash that starts with", [{ text: "0000" }], { scale: pop(t, 0.1) });
}

function blockReward(w: World, t: number) {
  const miner = spot(w, t, 150, 270);
  const chain = spot(w, t, 500, 262, 2);
  link(w, miner, chain, t);
  computer(w, miner, ORANGE, record(4, ORANGE), { scale: 1.9, island: 4.4, top: MINER_TOP });
  tag(w, miner, "Miner", BROWN, 94);
  chainIsland(w, chain, "Bitcoin", { color: ORANGE });
  send(w, miner, chain, t, 0.5, 1.8, "New block", "main");
  send(w, chain, miner, t, 2.1, 3.4, "New BTC", "gold");
  send(w, chain, miner, t, 3, 4.3, "Fees", "teal");
  const lines = ["New bitcoin", "+ fees from payments"].filter((_, i) => t > 3.4 + i * 0.9);
  card(w, 320, 96, 230, "Block reward", lines.map((text) => ({ text })), { rows: 2, scale: pop(t, 1.9) });
  say(w, miner, t, 4.5, "Paid ✓", "good", { h: 5.1 });
}

function difficulty(w: World, t: number) {
  const joins = (i: number) => (i < 2 ? 0 : 0.8 + (i - 2) * 0.9);
  const spots = network(w, t, {
    screen: (i) => working(t + i * 0.6),
    color: () => ORANGE,
    shown: (i) => (i < 2 ? 1 : ease(t, joins(i), joins(i) + 0.8)),
  });
  for (const i of [2, 3, 4]) say(w, spots[i], t, joins(i) + 0.8, "+ miner", "gold", { h: 3.9, until: joins(i) + 2 });
  const level = 2 + [2, 3, 4].filter((i) => t > joins(i) + 1.1).length;
  card(w, 330, 344, 256, "Difficulty", [{ text: "" }, { text: t > 4 ? "Still about 10 minutes a block" : "" }]);
  w.addTop((c) => {
    for (let i = 0; i < 5; i++) disc(c, 330 + (i - 2) * 24, 344, 7.5, i < level ? ORANGE : "#e3def9");
  });
}

const HALVINGS = [["2009", "50", 16], ["2012", "25", 8], ["2016", "12.5", 4], ["2020", "6.25", 2], ["2024", "3.125", 1]] as const;

function halving(w: World, t: number) {
  HALVINGS.forEach(([year, amount, coins], i) => {
    const start = 0.3 + i * 0.75;
    const s = spot(w, t, 76 + i * 122, 268, i * 1.2);
    w.lift(s.z, () => {
      w.island(...s.g, 3.4, MINER_TOP, "#b9aef0");
      w.coins(...s.g, Math.round(lerp(0, coins, ease(t, start, start + 0.6))));
    });
    say(w, s, t, start + 0.4, amount, i === 4 ? "main" : "gold", { h: coins * 0.3 + 1.1, scale: 0.95 });
    tag(w, s, year, BROWN, 78);
  });
  w.label("New bitcoin in each block", 420, 92, PURPLE_DARK);
  w.label("The limit: 21 million", 420, 120, TEAL_DARK, ease(t, 4.2, 4.7));
}

function mostWork(w: World, t: number) {
  const step: [number, number] = [122, 36];
  const fake = chainRow(w, t, {
    from: [200, 92],
    step,
    size: 1.9,
    shown: (i) => [1, ease(t, 0.8, 1.4), ease(t, 3, 3.6), 0][i],
    linked: (i) => ease(t, [0, 1.4, 3.6, 9][i], [0, 1.7, 3.9, 9.1][i]),
    color: (i) => (i ? RED : undefined),
  });
  const real = chainRow(w, t, {
    from: [74, 226],
    step,
    size: 1.9,
    phase: 1.5,
    shown: (i) => [1, 1, ease(t, 1.2, 1.8), ease(t, 2.3, 2.9)][i],
    linked: (i) => ease(t, [-1, -1, 1.8, 2.9][i], [0, 0, 2.1, 3.2][i]),
  });
  w.bubble(fake[1], "Changed payment", RED, "#ffffff", 0.85 * pop(t, 1.5, 0.4));
  w.bubble(fake[2], "Too slow ✕", RED, "#ffffff", 0.9 * pop(t, 4, 0.4));
  w.bubble(real[3], "Most work ✓", GREEN, "#ffffff", 0.9 * pop(t, 3.3, 0.4));
  w.label("One attacker", 92, 62, "#b3261e", ease(t, 0.8, 1.2));
  w.label("All the other miners", 126, 336, TEAL_DARK);
}

function lightning(w: World, t: number) {
  const ana = spot(w, t, 106, 172);
  const ben = spot(w, t, 534, 172, 2);
  const chain = spot(w, t, 320, 276, 1);
  link(w, ana, ben, t, { color: "#f0b429", v: ease(t, 1.7, 2.2) });
  person(w, ana, 0, "Ana");
  person(w, ben, 2, "Ben");
  chainIsland(w, chain, "Bitcoin", { color: ORANGE });
  send(w, ana, chain, t, 0.4, 1.6, "Open channel", "main", { h: 0.6 });
  // Quick payments back and forth, away from the blockchain
  for (const i of [0, 1, 2, 3]) {
    const [from, to] = i % 2 ? [ben, ana] : [ana, ben];
    send(w, from, to, t, 2.2 + i * 0.55, 2.95 + i * 0.55, i % 2 ? "0.002" : "0.001", "gold");
  }
  send(w, ben, chain, t, 4.5, 5.4, "Close", "main", { h: 0.6 });
  say(w, chain, t, 5.35, "Saved ✓", "good", { h: 2.8 });
  w.bubble(sky(w, 320, 92), "Lightning channel", YELLOW, YELLOW_TEXT, 0.95 * pop(t, 2), 1);
}

/** What Bitcoin does. The words are in ../index.ts. */
export const drawBitcoin = lesson(peerToPeer, utxo, proofOfWork, blockReward, difficulty, halving, mostWork, lightning);
