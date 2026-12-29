import { ease, lerp } from "../time";
import type { World } from "../world";
import { at, balance, ballot, card, computer, icon, lesson, link, meter, person, phone, pool, say, send, spot, tag, words } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, RED, TEAL } from "./shared";

function lendingPool(w: World, t: number) {
  const shared = spot(w, t, 324, 220, 1);
  const lenders = [spot(w, t, 100, 140), spot(w, t, 100, 300, 2)];
  const borrower = spot(w, t, 548, 250, 3);
  lenders.forEach((s) => link(w, s, shared, t));
  link(w, shared, borrower, t);
  lenders.forEach((s, i) => {
    person(w, s, i, ["Ana", "Ben"][i]);
    send(w, s, shared, t, 0.4 + i * 0.5, 1.8 + i * 0.5, "100 USDC", "gold");
  });
  person(w, borrower, 2, "Carla");
  pool(w, shared, t < 1.8 ? 0.2 : t < 2.3 ? 0.6 : t < 3 ? 1 : 0.6, "Aave pool");
  send(w, shared, borrower, t, 3, 4.3, "80 USDC", "teal");
  say(w, borrower, t, 4.4, "Borrowed ✓", "good");
}

function interest(w: World, t: number) {
  const ana = spot(w, t, 108, 250);
  const shared = spot(w, t, 324, 220, 1);
  const carla = spot(w, t, 548, 250, 2);
  link(w, ana, shared, t);
  link(w, shared, carla, t);
  phone(w, ana, balance(String(100 + [2, 3.5, 5].filter((x) => t > x).length)));
  tag(w, ana, "Ana’s aTokens");
  pool(w, shared, 0.6, "Aave pool");
  person(w, carla, 2, "Carla");
  for (const k of [0, 1, 2]) {
    send(w, carla, shared, t, 0.2 + k * 1.5, 1.1 + k * 1.5, "Interest", "gold");
    send(w, shared, ana, t, 1.1 + k * 1.5, 2 + k * 1.5, "+ 1", "good");
  }
}

function rates(w: World, t: number) {
  const shared = spot(w, t, 320, 268, 1);
  const people = [spot(w, t, 92, 276), spot(w, t, 548, 276, 2)];
  const used = lerp(0.3, 0.9, ease(t, 0.8, 2.4)) - 0.45 * ease(t, 3.9, 5.1);
  people.forEach((s) => link(w, shared, s, t));
  people.forEach((s, i) => {
    person(w, s, i + 1);
    send(w, shared, s, t, 0.4 + i * 0.4, 1.8 + i * 0.4, "Borrow", "teal");
  });
  send(w, people[1], shared, t, 3.4, 4.8, "Pay back", "gold");
  pool(w, shared, 1 - used * 0.9);
  meter(w, 176, 76, 200, "Part of the pool in use", used, { color: used > 0.7 ? RED : TEAL });
  card(w, 480, 76, 200, "Interest rate", [{ text: `${Math.round(2 + used * 10)}% a year`, color: used > 0.7 ? RED : GREEN }]);
}

function collateral(w: World, t: number) {
  const ana = spot(w, t, 108, 262);
  const shared = spot(w, t, 390, 236, 1);
  link(w, ana, shared, t);
  person(w, ana, 0, "Ana");
  pool(w, shared, t > 1.9 ? 1 : 0.6, "Aave");
  send(w, ana, shared, t, 0.5, 1.9, "$1,000 of ETH", "gold");
  if (t > 1.9) icon(w, at(shared, 4.6), "locked", PURPLE, 1.1);
  send(w, shared, ana, t, 2.8, 4.2, "$600 loan", "teal");
  card(w, 170, 82, 220, "Ana’s loan", [
    { text: t > 1.9 ? "Locked: $1,000" : "Locked: $0" },
    { text: t > 4.2 ? "Borrowed: $600" : "Borrowed: $0" },
  ]);
  say(w, ana, t, 4.4, "Keeps her ETH", "good");
}

function liquidation(w: World, t: number) {
  const shared = spot(w, t, 300, 266, 1);
  const other = spot(w, t, 546, 262, 2);
  const value = Math.round(lerp(1000, 700, ease(t, 0.8, 2)) / 10) * 10;
  const health = (value * 0.8) / 600;
  const paid = t > 4;
  link(w, shared, other, t);
  pool(w, shared, paid ? 0.6 : 1, "Aave");
  computer(w, other, PURPLE, words("!", RED, "#ffffff", 26));
  tag(w, other, "Liquidator");
  card(w, 170, 92, 250, "Ana’s loan", [
    { text: `Locked ETH: $${value.toLocaleString("en-US")}` },
    { text: "Borrowed: $600" },
    { text: `Health: ${health.toFixed(2)}`, color: health < 1 ? RED : GREEN },
  ]);
  w.bubble([...w.ground(452, 96), 0], "Below 1: too low", RED, "#ffffff", t > 2.1 && t < 5.9 ? 0.95 : 0);
  send(w, other, shared, t, 2.7, 4, "Repays $300", "gold");
  send(w, shared, other, t, 4.1, 5.3, "ETH + bonus", "teal");
}

function flashLoan(w: World, t: number) {
  const shared = spot(w, t, 150, 262);
  const trader = spot(w, t, 500, 266, 1);
  link(w, shared, trader, t);
  pool(w, shared, t < 0.5 || t > 4.6 ? 1 : 0.2, "Aave pool");
  computer(w, trader, "#ff8a73", words("$", PURPLE_DARK, "#ffffff", 26), { scale: 1.6, island: 3.8 });
  tag(w, trader, "Trader’s program", undefined, 84);
  send(w, shared, trader, t, 0.5, 1.8, "Loan", "teal");
  say(w, trader, t, 1.9, "Trades with it", "ask", { h: 4.4, until: 3.1 });
  send(w, trader, shared, t, 3.3, 4.6, "Loan + fee", "gold");
  const done = (at: number, text: string) => ({ text: t > at ? `${text} ✓` : text, color: t > at ? GREEN : undefined });
  card(w, 320, 88, 240, "One transaction", [done(1.8, "Borrow"), done(3.1, "Use"), done(4.6, "Pay back")]);
}

function hub(w: World, t: number) {
  const center = spot(w, t, 320, 214);
  const spokes = [[92, 116], [548, 116], [92, 308], [548, 308]].map(([x, y], i) => spot(w, t, x, y, i * 1.4));
  spokes.forEach((s) => link(w, center, s, t));
  pool(w, center, 1, "Hub: the money");
  spokes.forEach((s, i) => {
    computer(w, s, ["#ff8a73", "#ffc24a", "#6f9bff", TEAL][i], words("%", PURPLE_DARK, "#ffffff", 22));
    tag(w, s, "Spoke");
    send(w, center, s, t, 0.7 + i * 0.6, 2 + i * 0.6, "USDC", "teal");
    say(w, s, t, 2.1 + i * 0.6, "Ready ✓", "good");
  });
}

const governance = (w: World, t: number) =>
  ballot(w, t, { voter: (s, i) => person(w, s, i), question: "Add a new coin?", before: "?", after: "✓", name: "Aave" });

/** What Aave does. The words are in ../index.ts. */
export const drawAave = lesson(lendingPool, interest, rates, collateral, liquidation, flashLoan, hub, governance);
