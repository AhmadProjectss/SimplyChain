import { arc, ease, pop } from "../time";
import type { World } from "../world";
import { at, balance, blockBox, card, chainIsland, chainRow, code, computer, icon, lesson, link, person, phone, say, send, sky, spot, tag, waitingBox } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, RED } from "./shared";

const PAID = "Ana → Ben: 5";

function transaction(w: World, t: number) {
  const ana = spot(w, t, 116, 262);
  const chain = spot(w, t, 500, 236, 2);
  link(w, ana, chain, t, { h: 0.8 });
  person(w, ana, 0, "Ana");
  chainIsland(w, chain, "Blockchain");
  const lines = ["From: Ana", "To: Ben", "Amount: 5"].filter((_, i) => t > 1 + i * 0.6);
  card(w, 300, 108, 190, "Transaction", lines.map((text) => ({ text })), { rows: 3, scale: pop(t, 0.5) });
  send(w, ana, chain, t, 3, 4.5, "Send 5 to Ben", "main", { h: 0.8 });
  say(w, chain, t, 4.5, "Received ✓", "good", { h: 3 });
}

function signature(w: World, t: number) {
  const ana = spot(w, t, 130, 250);
  const other = spot(w, t, 480, 316, 2);
  const signed = t > 2.4;
  phone(w, ana, balance("5"));
  tag(w, ana, "Ana’s wallet");
  computer(w, other, RED, code());
  tag(w, other, "Someone else", "#b3261e", 70);
  card(w, 400, 112, 210, "Transaction", [{ text: PAID }, ...(signed ? [{ text: "Signed by Ana ✓", color: GREEN }] : [])], { rows: 2, scale: pop(t, 0.4) });
  const v = ease(t, 1, 2.4);
  if (v < 1) icon(w, arc(at(ana, 4.4), sky(w, 500, 72), v, 4), "key", PURPLE, pop(t, 0.6));
  icon(w, sky(w, 500, 72), "locked", GREEN, 0.9 * pop(t, 2.4));
  say(w, other, t, 3.3, "Change it to 500?", "ask", { until: 4.3 });
  say(w, other, t, 4.5, "Doesn’t match ✕", "bad");
}

function mempool(w: World, t: number) {
  const pool = spot(w, t, 452, 214, 2);
  const payments = [PAID, "Cleo → Dan: 2", "Eve → Finn: 9"];
  const people = [[216, 104], [130, 196], [96, 304]].map(([x, y], i) => spot(w, t, x, y, i * 1.6));
  people.forEach((s) => link(w, s, pool, t, { h: 1.8 }));
  people.forEach((s, i) => {
    person(w, s, i);
    send(w, s, pool, t, 0.7 + i * 0.75, 2.1 + i * 0.75, payments[i], "gold", { h: 1.8 });
  });
  waitingBox(w, pool, 4 + payments.filter((_, i) => t > 2.1 + i * 0.75).length, t);
  say(w, pool, t, 4, "Waiting for a block", "main", { h: 5.6 });
  tag(w, pool, "Mempool", PURPLE_DARK, 126);
}

function intoBlock(w: World, t: number) {
  const pool = spot(w, t, 160, 220);
  const block = spot(w, t, 476, 220, 2);
  const start = (i: number) => 0.6 + i * 0.7;
  link(w, pool, block, t, { h: 2.4 });
  waitingBox(w, pool, 8 - [0, 1, 2].filter((i) => t > start(i)).length, t);
  blockBox(w, block, [0, 1, 2].map((i) => ease(t, start(i) + 1.3, start(i) + 1.6)), ease(t, 4.2, 4.8));
  for (const i of [0, 1, 2]) send(w, pool, block, t, start(i), start(i) + 1.3, "Valid ✓", "good", { h: 2.4 });
  say(w, pool, t, 3.2, "Not enough money ✕", "bad", { h: 5.6 });
  say(w, block, t, 4.8, "New block ✓", "good", { h: 5.4 });
  tag(w, pool, "Waiting", PURPLE_DARK, 126);
  tag(w, block, "Block", PURPLE_DARK, 126);
}

function confirmations(w: World, t: number) {
  const arrive = (i: number) => (i === 0 ? 0 : 0.2 + i * 1.2);
  const tops = chainRow(w, t, {
    from: [100, 142],
    step: [147, 48],
    size: 2.7,
    shown: (i) => (i === 0 ? 1 : ease(t, arrive(i), arrive(i) + 0.7)),
    linked: (i) => ease(t, arrive(i) + 0.7, arrive(i) + 1),
  });
  const count = [0, 1, 2, 3].filter((i) => i === 0 || t > arrive(i) + 0.9).length;
  const since = count === 1 ? 0.6 : arrive(count - 1) + 0.9;
  w.bubble(tops[0], count === 1 ? "1 confirmation" : `${count} confirmations`, GREEN, "#ffffff", 0.85 * pop(t, since, 0.35));
  w.label(PAID, 100, 246, PURPLE_DARK);
  w.label("Harder and harder to undo", 210, 356, PURPLE_DARK, ease(t, 3.6, 4.1));
}

function transactionId(w: World, t: number) {
  const ana = spot(w, t, 104, 262);
  const chain = spot(w, t, 524, 246, 2);
  link(w, ana, chain, t, { h: 0.6 });
  phone(w, ana, balance("ID"));
  tag(w, ana, "Anyone");
  chainIsland(w, chain, "Blockchain");
  send(w, ana, chain, t, 0.7, 2.2, "Find 0x8f3…c21", "main", { h: 0.6 });
  const lines = [{ text: "From: Ana" }, { text: "To: Ben" }, { text: "Amount: 5" }, { text: "Confirmed ✓", color: GREEN }];
  card(w, 314, 128, 220, "ID: 0x8f3…c21", lines.filter((_, i) => t > 2.8 + i * 0.4), { rows: 4, scale: pop(t, 2.4) });
}

export const drawTransactions = lesson(transaction, signature, mempool, intoBlock, confirmations, transactionId);
