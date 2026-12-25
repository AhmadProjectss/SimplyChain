import { ease, pop } from "../time";
import type { World } from "../world";
import { NODES, PEOPLE, at, blockBox, chainRow, computer, face, lesson, link, network, person, record, say, send, spot, tag } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, TEAL, TEAL_DARK } from "./shared";

const PAID = "Ana → Ben: 5";

function oneKeeper(w: World, t: number) {
  const ana = spot(w, t, 104, 262);
  const ben = spot(w, t, 536, 262, 2.4);
  const company = spot(w, t, 320, 208, 1.2);
  const [x, y] = company.g;
  link(w, ana, company, t);
  link(w, company, ben, t);
  person(w, ana, 0, "Ana");
  person(w, ben, 2, "Ben");
  w.lift(company.z, () => {
    w.island(x, y, 6, "#d9d2ff", "#9d8fe6");
    w.bank(x + 0.5, y - 2);
    w.monitor(x - 0.4, y + 1.7, PURPLE, record(t > 2.4 ? 4 : 3), { scale: 1.2, w: 3, h: 2.6 });
  });
  send(w, ana, company, t, 0.8, 2.4, "Pay Ben 5", "ask");
  w.bubble([x - 0.4, y + 1.7, 4.2 + company.z], PAID, PURPLE, "#ffffff", 0.85 * pop(t, 2.4, 0.4), 1 - ease(t, 3.2, 3.5));
  send(w, company, ben, t, 3.4, 4.9, "+5", "good");
  say(w, ben, t, 4.9, "+5", "good");
  w.label("One company", 320, 92, PURPLE_DARK);
}

function nodes(w: World, t: number) {
  const spots = network(w, t, { screen: (i) => record(!i || t > 2.5 + i * 0.12 ? 4 : 0, TEAL), color: () => TEAL });
  for (let i = 1; i < NODES.length; i++) send(w, spots[0], spots[i], t, 1 + i * 0.12, 2.5 + i * 0.12, "Copy", "gold", { h: 1, scale: 0.8 });
  spots.forEach((s, i) => say(w, s, t, 3.2 + i * 0.2, "Same record ✓", "good", { h: 3.9, scale: 0.72 }));
  tag(w, spots[0], "Node", TEAL_DARK, 90, ease(t, 0.6, 1));
}

function blocks(w: World, t: number) {
  const block = spot(w, t, 450, 222, 2);
  const payments = [PAID, "Cleo → Dan: 2", "Eve → Finn: 9"];
  [[216, 104], [150, 200], [88, 304]].forEach(([x, y], i) => {
    const s = spot(w, t, x, y, i * 1.6);
    computer(w, s, PEOPLE[i], face, { scale: 1.12, island: 2.7 });
    link(w, s, block, t, { h: 1.8 });
    send(w, s, block, t, 0.9 + i * 0.75, 2.3 + i * 0.75, payments[i], "gold", { h: 1.8 });
  });
  blockBox(w, block, payments.map((_, i) => ease(t, 2.3 + i * 0.75, 2.6 + i * 0.75)), ease(t, 4, 4.6));
  say(w, block, t, 4.6, "New block ✓", "good", { h: 5.4, scale: 1 });
  w.label("Payments", 90, 66, PURPLE_DARK);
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
    const isNew = i === 3;
    const size = 0.85 * pop(t, i === 0 ? 0.6 : 1.3 + i * 1.1, 0.4);
    w.bubble(p, isNew ? "New block" : `Block ${i + 1}`, isNew ? GREEN : "#ffffff", isNew ? "#ffffff" : PURPLE_DARK, size);
  });
  w.label("Each block links back to the one before", 214, 352, PURPLE_DARK, ease(t, 2.4, 2.9));
}

function consensus(w: World, t: number) {
  const agreed = t > 4.5;
  const spots = network(w, t, { screen: () => record(agreed ? 4 : 3, agreed ? GREEN : "#cfc8f3"), color: () => (agreed ? GREEN : TEAL) });
  for (let i = 1; i < NODES.length; i++) send(w, spots[0], spots[i], t, 1.1 + i * 0.1, 2.6 + i * 0.1, "New block?", "ask", { h: 1, scale: 0.78 });
  say(w, spots[0], t, 0.5, "New block", "main", { h: 3.9, until: 1.1 });
  spots.forEach((s, i) => {
    if (agreed) w.bubble(at(s, 3.9), "Added ✓", GREEN, "#ffffff", 0.8);
    else say(w, s, t, 2.9 + i * 0.25, "OK", "teal", { h: 3.9, scale: 0.8 });
  });
}

function tamper(w: World, t: number) {
  const step: [number, number] = [122, 36];
  // The change is made in block 2; the damage then runs down the chain
  const broken = (i: number) => i > 0 && t > 1.7 + (i - 1) * 0.5;
  const changed = chainRow(w, t, { from: [200, 92], step, size: 1.9, broken });
  const honest = chainRow(w, t, { from: [74, 226], step, size: 1.9, phase: 1.5 });
  if (t < 1.7) w.bubble(changed[1], PAID, "#ffffff", PURPLE_DARK, 0.8 * pop(t, 0.5, 0.4));
  else w.bubble(changed[1], "Ana → Ben: 500", "#e5484d", "#ffffff", 0.85 * pop(t, 1.7, 0.4));
  w.bubble(changed[3], "Ignored ✕", "#e5484d", "#ffffff", 0.9 * pop(t, 3.9, 0.4));
  w.bubble(honest[1], PAID, GREEN, "#ffffff", 0.8 * pop(t, 3.3, 0.4));
  w.label("One changed copy", 92, 62, "#b3261e", ease(t, 1.7, 2.1));
  w.label("Everyone else’s copy", 126, 336, TEAL_DARK, ease(t, 0.6, 1));
}

/** What a blockchain is. The words for every lesson are in lib/learn/lessons.ts. */
export const drawBlockchain = lesson(oneKeeper, nodes, blocks, chain, consensus, tamper);
