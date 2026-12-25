import { ease, pop } from "../time";
import type { World } from "../world";
import { NODES, ORANGE, at, card, chainIsland, computer, filling, lesson, link, network, record, say, send, spot, staker, tag, working } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, TEAL, TEAL_DARK } from "./shared";

function fullNode(w: World, t: number) {
  const node = spot(w, t, 170, 236);
  const other = spot(w, t, 520, 296, 2);
  const accepted = t > 4.3;
  link(w, node, other, t);
  computer(w, node, TEAL, accepted ? record(4) : t > 2.1 ? working(t) : record(3, "#cfc8f3"), { scale: 2, island: 4.6, top: "#c9f2e6" });
  computer(w, other, TEAL, record(4), { top: "#c9f2e6" });
  tag(w, node, "Full node", TEAL_DARK, 96);
  tag(w, other, "Another node", TEAL_DARK);
  send(w, other, node, t, 0.6, 2.1, "New block", "main");
  const checks = ["Signatures ✓", "Balances ✓", "Links to last block ✓"].filter((_, i) => t > 2.6 + i * 0.5);
  card(w, 420, 112, 220, "Checking the rules", checks.map((text) => ({ text, color: GREEN })), { rows: 3, scale: pop(t, 2.1) });
  say(w, node, t, 4.3, "Accepted ✓", "good", { h: 5.4, scale: 0.95 });
}

function anyoneCanJoin(w: World, t: number) {
  const off = t > 3.6;
  const spots = network(w, t, {
    screen: (i) => (off && i === 2 ? () => {} : record(4, TEAL)),
    color: (i) => (off && i === 2 ? "#b4aecb" : TEAL),
    shown: (i) => (i < 3 ? 1 : ease(t, 0.5 + (i - 3) * 0.9, 1.3 + (i - 3) * 0.9)),
  });
  say(w, spots[3], t, 1.4, "Joined", "good", { until: 3.2, h: 3.9 });
  say(w, spots[4], t, 2.3, "Joined", "good", { until: 3.2, h: 3.9 });
  w.offline(at(spots[2], 5), pop(t, 3.6), 1);
  for (const i of [0, 1, 3, 4]) say(w, spots[i], t, 4.2 + i * 0.1, "Still on ✓", "teal", { h: 3.9, scale: 0.78 });
}

function miners(w: World, t: number) {
  const spots = [[126, 178], [320, 134], [514, 178]].map(([x, y], i) => spot(w, t, x, y, i * 1.5));
  const chain = spot(w, t, 320, 290, 3);
  const solved = t > 2.6;
  spots.forEach((s, i) => {
    link(w, s, chain, t, { h: 0.6 });
    computer(w, s, i === 0 && solved ? GREEN : ORANGE, i === 0 && solved ? record(4) : working(t + i * 0.7), { scale: 1.4, island: 3.4 });
    if (i > 0) say(w, s, t, 0.5 + i * 0.2, "Guessing…", "ask", { until: 2.6, h: 3.9 });
  });
  chainIsland(w, chain, "Bitcoin", { color: ORANGE });
  say(w, spots[0], t, 0.5, "Guessing…", "ask", { until: 2.4, h: 3.9 });
  say(w, spots[0], t, 2.6, "Solved ✓", "good", { until: 4.4, h: 3.9 });
  send(w, spots[0], chain, t, 3, 4.2, "New block", "main", { h: 0.6 });
  say(w, chain, t, 4.2, "Added ✓", "good", { h: 2.6 });
  say(w, spots[0], t, 4.7, "+ BTC", "gold", { h: 3.9, scale: 1 });
}

function staking(w: World, t: number) {
  [[120, 262], [320, 212], [520, 262]].forEach(([x, y], i) => {
    const above = staker(w, spot(w, t, x, y, i * 1.6), record(4, TEAL), { count: filling(t, 0.8 + i * 0.3) });
    w.bubble(above, "ETH locked", PURPLE, "#ffffff", 0.85 * pop(t, 2.2 + i * 0.3));
  });
  w.label("Validators", 320, 80, TEAL_DARK);
}

function takingTurns(w: World, t: number) {
  // The choice jumps around, then settles on the middle one
  const order = [2, 4, 1, 3, 0];
  const picked = order[Math.min(4, Math.floor(t / 0.35))];
  const spots = network(w, t, { screen: () => record(t > 4.4 ? 4 : 3, t > 4.4 ? GREEN : "#cfc8f3"), color: (i) => (i === picked ? PURPLE : TEAL) });
  say(w, spots[0], t, 1.5, "Picked", "main", { h: 3.9, until: 2.2 });
  for (let i = 1; i < NODES.length; i++) {
    send(w, spots[0], spots[i], t, 2 + i * 0.1, 3.3 + i * 0.1, "New block", "ask", { h: 1, scale: 0.78 });
    say(w, spots[i], t, 3.5 + i * 0.2, "Vote ✓", "teal", { h: 3.9 });
  }
  say(w, spots[0], t, 4.6, "+ ETH", "gold", { h: 3.9, scale: 1 });
}

function slashing(w: World, t: number) {
  const cheat = spot(w, t, 180, 236);
  const others = [spot(w, t, 510, 146, 1.6), spot(w, t, 510, 296, 3)];
  const caught = t > 3.2;
  others.forEach((s, i) => {
    link(w, cheat, s, t);
    computer(w, s, TEAL, record(3, "#cfc8f3"), { scale: 1.4, island: 3.4, top: "#c9f2e6" });
    send(w, cheat, s, t, 0.8, 2.3, i ? "Block B" : "Block A", "main");
    say(w, s, t, 2.5 + i * 0.2, "Two blocks? ✕", "bad", { h: 3.9 });
  });
  const above = staker(w, cheat, record(4, caught ? "#e5484d" : TEAL), { count: 5, failed: caught, lost: ease(t, 3.6, 4.9) });
  w.bubble(above, "ETH locked", PURPLE, "#ffffff", 0.85 * pop(t, 0.3), 1 - ease(t, 3, 3.2));
  w.bubble(above, "− ETH", "#e5484d", "#ffffff", pop(t, 3.8));
  tag(w, cheat, "Cheating validator", caught ? "#b3261e" : PURPLE_DARK, 104);
}

export const drawValidators = lesson(fullNode, anyoneCanJoin, miners, staking, takingTurns, slashing);
