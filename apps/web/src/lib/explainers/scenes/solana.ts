import { ease, pop } from "../time";
import type { World } from "../world";
import { at, blockBox, chainIsland, chainRow, code, computer, feeSplit, filling, lesson, link, meter, person, record, say, send, spot, staker, tag, words } from "./props";
import { GREEN, PURPLE_DARK, TEAL, TEAL_DARK } from "./shared";

const SOLANA = "#8b5cf6";
const CORNERS: [number, number][] = [[92, 146], [548, 146], [92, 304], [548, 304]];

function speed(w: World, t: number) {
  const chain = spot(w, t, 320, 236);
  const people = CORNERS.map(([x, y], i) => spot(w, t, x, y, i * 1.5));
  people.forEach((s) => link(w, s, chain, t));
  chainIsland(w, chain, "Solana", { size: 7.6, color: SOLANA, blocks: 4 });
  people.forEach((s, i) => {
    person(w, s, i);
    for (let k = 0; k < 5; k++) send(w, s, chain, t, 0.3 + i * 0.2 + k * 0.95, 1.2 + i * 0.2 + k * 0.95, `$${[2, 5, 1, 9][(i + k) % 4]}`, k % 2 ? "teal" : "gold", { scale: 0.7 });
  });
  say(w, chain, t, 1.4, "Fast and cheap", "main", { h: 7.4, scale: 1 });
}

function parallel(w: World, t: number) {
  const people = [spot(w, t, 100, 122), spot(w, t, 226, 226, 1), spot(w, t, 100, 322, 2)];
  const accounts = [spot(w, t, 520, 118, 3), spot(w, t, 520, 308, 4)];
  const to = [0, 0, 1];
  people.forEach((s, i) => link(w, s, accounts[to[i]], t, { h: 0.8 }));
  people.forEach((s, i) => person(w, s, i));
  accounts.forEach((s, i) => {
    computer(w, s, SOLANA, words(String(i + 1), PURPLE_DARK, "#ffffff", 26), { scale: 1.5, island: 3.6 });
    tag(w, s, `Account ${i + 1}`, undefined, i ? 80 : 74);
    say(w, s, t, 2, "Done ✓", "good", { h: 4.3, until: i ? 99 : 4.2 });
  });
  for (const i of [0, 2]) send(w, people[i], accounts[to[i]], t, 0.6, 2, "Pay", "gold", { h: 0.8 });
  say(w, people[1], t, 0.6, "Same account: wait", "ask", { until: 2.6 });
  send(w, people[1], accounts[0], t, 2.8, 4.2, "Pay", "gold", { h: 0.8 });
  say(w, accounts[0], t, 4.4, "Done ✓", "good", { h: 4.3 });
  w.label("At the same time", 320, 48, PURPLE_DARK, ease(t, 0.8, 1.1) * (1 - ease(t, 2.6, 2.9)));
}

function leaders(w: World, t: number) {
  const arrive = (i: number) => 0.3 + i * 0.85;
  const now = spot(w, t, 112, 318, 1);
  const next = spot(w, t, 548, 130, 2);
  const tops = chainRow(w, t, {
    from: [104, 138],
    step: [140, 50],
    size: 2.6,
    shown: (i) => ease(t, arrive(i), arrive(i) + 0.45),
    linked: (i) => ease(t, arrive(i) + 0.45, arrive(i) + 0.7),
    color: () => SOLANA,
  });
  tops.forEach((p, i) => w.bubble(p, `${(i * 0.2).toFixed(1)} s`, "#ffffff", PURPLE_DARK, 0.9 * pop(t, arrive(i) + 0.45, 0.3)));
  const turn = t > 4.2;
  computer(w, now, turn ? "#b9b2d8" : TEAL, record(4, TEAL), { top: turn ? "#ffffff" : "#c9f2e6" });
  computer(w, next, turn ? TEAL : "#b9b2d8", record(turn ? 4 : 2, TEAL), { top: turn ? "#c9f2e6" : "#ffffff" });
  say(w, now, t, 0.2, "My turn: 4 blocks", "teal", { until: 4 });
  say(w, next, t, 4.3, "My turn", "teal");
  tag(w, now, "Validator A", TEAL_DARK, 66);
  tag(w, next, "Validator B", TEAL_DARK, 66);
}

function finality(w: World, t: number) {
  const block = spot(w, t, 320, 262);
  const validators = CORNERS.map(([x, y], i) => spot(w, t, x, y + 6, i * 1.5));
  const votes = 0.86 * ease(t, 1, 2.8);
  const final = votes >= 0.8;
  const pairs = [[0, 1], [1, 3], [3, 2], [2, 0]];
  pairs.forEach(([a, b]) => link(w, validators[a], validators[b], t, { h: a + b === 1 ? 2 : 1 }));
  validators.forEach((s) => computer(w, s, TEAL, record(4, TEAL), { top: "#c9f2e6" }));
  pairs.forEach(([a, b], i) => send(w, validators[a], validators[b], t, 0.4 + i * 0.25, 1.9 + i * 0.25, "Vote", "teal", { h: a + b === 1 ? 2 : 1 }));
  blockBox(w, block, [1, 1, 1], final ? 1 : 0.2);
  meter(w, 320, 50, 200, "Votes from staked SOL", votes, { mark: 0.8, color: final ? GREEN : TEAL });
  w.bubble(at(block, 6), "Final ✓", GREEN, "#ffffff", 1.05 * pop(t, 2.8, 0.4));
}

function programs(w: World, t: number) {
  const program = spot(w, t, 180, 240);
  const accounts = [spot(w, t, 500, 116, 1), spot(w, t, 500, 308, 2)];
  accounts.forEach((s) => link(w, program, s, t));
  computer(w, program, SOLANA, code(), { scale: 2.2, island: 5.2, top: "#e4d9ff" });
  tag(w, program, "Program: the code", undefined, 104);
  accounts.forEach((s, i) => {
    const done = 1.9 + i * 1.6;
    computer(w, s, ["#ff8a73", "#ffc24a"][i], record(t > done ? 3 : 2, t > done ? GREEN : "#cfc8f3"), { scale: 1.5, island: 3.6 });
    tag(w, s, ["Ana’s account: data", "Ben’s account: data"][i], undefined, 80);
    send(w, program, s, t, 0.5 + i * 1.6, done, "Update", "main");
    say(w, s, t, done, "Saved ✓", "good", { h: 4.3 });
  });
}

const fees = (w: World, t: number) =>
  feeSplit(w, t, { chain: "Solana", color: SOLANA, fee: "0.000005 SOL", burned: "Half", paid: "Half", earned: "+ half" });

function staking(w: World, t: number) {
  const people = [spot(w, t, 104, 122), spot(w, t, 104, 308, 1)];
  const validator = spot(w, t, 470, 236, 2);
  people.forEach((s) => link(w, s, validator, t));
  people.forEach((s, i) => {
    person(w, s, i, ["Ana", "Ben"][i]);
    send(w, s, validator, t, 0.4 + i * 0.5, 1.8 + i * 0.5, `${[10, 5][i]} SOL`, "gold");
    send(w, validator, s, t, 3 + i * 0.3, 4.3 + i * 0.3, "Reward", "good");
    say(w, s, t, 4.5 + i * 0.3, "Still my SOL", "main");
  });
  staker(w, validator, record(4, TEAL), { count: filling(t, 1.8) });
  tag(w, validator, "Validator", TEAL_DARK, 100);
}

/** What Solana does. The words are in ../index.ts. */
export const drawSolana = lesson(speed, parallel, leaders, finality, programs, fees, staking);
