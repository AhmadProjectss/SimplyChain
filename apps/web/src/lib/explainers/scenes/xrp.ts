import { ease, pop } from "../time";
import type { World } from "../world";
import { at, card, chainIsland, computer, fire, icon, lesson, link, meter, person, pool, record, say, send, spot, tag, token, words, working } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, RED, TEAL } from "./shared";

const XRP = "#4a78b5";

function payments(w: World, t: number) {
  const ana = spot(w, t, 100, 262);
  const chain = spot(w, t, 320, 232, 1);
  const ben = spot(w, t, 544, 262, 2);
  link(w, ana, chain, t);
  link(w, chain, ben, t);
  person(w, ana, 0, "Ana, in Canada");
  person(w, ben, 1, "Ben, in Japan");
  chainIsland(w, chain, "XRP Ledger", { size: 7, color: XRP, blocks: 4 });
  send(w, ana, chain, t, 0.5, 1.9, "100 XRP", "gold");
  send(w, chain, ben, t, 2.1, 3.5, "100 XRP", "gold");
  say(w, ben, t, 3.6, "+ 100 XRP", "good");
  w.label("A few seconds", 320, 84, PURPLE_DARK, ease(t, 3.6, 4));
}

function consensus(w: World, t: number) {
  const server = spot(w, t, 320, 274);
  const trusted = [[92, 170], [220, 104], [420, 104], [552, 166], [544, 312]].map(([x, y], i) => spot(w, t, x, y, i * 1.3));
  const yes = [0, 1, 2, 4];
  trusted.forEach((s) => link(w, s, server, t));
  const share = 0.2 * yes.filter((_, k) => t > 2 + k * 0.4).length;
  const agreed = share >= 0.8;
  trusted.forEach((s, i) => {
    computer(w, s, TEAL, record(4, TEAL), { top: "#c9f2e6" });
    const k = yes.indexOf(i);
    const start = k < 0 ? 1.4 : 0.6 + k * 0.4;
    send(w, s, server, t, start, start + 1.4, k < 0 ? "No" : "Yes", k < 0 ? "ask" : "teal");
  });
  computer(w, server, agreed ? GREEN : XRP, agreed ? words("✓", GREEN, "#ffffff", 28) : working(t), { scale: 1.9, island: 4.6 });
  tag(w, server, "Your server", undefined, 96);
  meter(w, 130, 330, 170, "Agreement", share, { mark: 0.8, color: agreed ? GREEN : TEAL });
  say(w, server, t, 3.5, "Confirmed ✓", "good", { h: 5.4 });
}

function burnedCost(w: World, t: number) {
  const ana = spot(w, t, 104, 250);
  const chain = spot(w, t, 320, 226, 1);
  const burn = spot(w, t, 540, 268, 2);
  link(w, ana, chain, t);
  link(w, chain, burn, t);
  person(w, ana, 0, "Ana");
  chainIsland(w, chain, "XRP Ledger", { color: XRP });
  w.lift(burn.z, () => w.island(...burn.g, 3.8, "#ffe3d3", "#b9aef0"));
  fire(w, at(burn, 0.1), 0.7 + 0.35 * ease(t, 3.4, 3.8) * (1 - ease(t, 4.6, 5.4)), t);
  send(w, ana, chain, t, 0.5, 1.8, "0.00001 XRP", "gold");
  send(w, chain, burn, t, 2.1, 3.5, "0.00001 XRP", "gold");
  w.bubble(at(burn, 4.9), "Gone for good", RED, "#ffffff", 0.9 * pop(t, 3.7, 0.4));
}

function supply(w: World, t: number) {
  const all = spot(w, t, 170, 220);
  const ripple = spot(w, t, 500, 120, 1);
  const founders = spot(w, t, 500, 306, 2);
  link(w, all, ripple, t);
  link(w, all, founders, t);
  pool(w, all, t < 2 ? 1 : t < 2.8 ? 0.5 : 0, "100 billion XRP");
  computer(w, ripple, XRP, words("80", PURPLE_DARK, "#ffffff", 24), { scale: 1.7, island: 4 });
  tag(w, ripple, "Ripple, a company", undefined, 82);
  computer(w, founders, "#ffc24a", words("20", PURPLE_DARK, "#ffffff", 24), { scale: 1.3 });
  tag(w, founders, "The founders");
  send(w, all, ripple, t, 1.4, 2.8, "80 billion", "gold");
  send(w, all, founders, t, 2.4, 3.8, "20 billion", "gold");
  w.label("2012", 170, 84, PURPLE);
}

function bridge(w: World, t: number) {
  const ana = spot(w, t, 96, 262);
  const middle = spot(w, t, 320, 244, 1);
  const ben = spot(w, t, 548, 262, 2);
  link(w, ana, middle, t);
  link(w, middle, ben, t);
  person(w, ana, 0, "Ana has dollars");
  person(w, ben, 1, "Ben wants pesos");
  computer(w, middle, XRP, t > 1.8 && t < 3 ? working(t) : record(4, XRP), { scale: 1.9, island: 4.6 });
  tag(w, middle, "XRP Ledger", undefined, 96);
  send(w, ana, middle, t, 0.4, 1.7, "20 dollars", "good");
  token(w, at(middle, 5.6), "XRP", XRP, 1.4 * pop(t, 1.8) * (1 - ease(t, 4.8, 5.2)));
  send(w, middle, ben, t, 3, 4.3, "350 pesos", "gold");
  say(w, ben, t, 4.4, "Arrived ✓", "good");
}

function exchange(w: World, t: number) {
  const ana = spot(w, t, 100, 262);
  const market = spot(w, t, 320, 254, 1);
  const ben = spot(w, t, 544, 262, 2);
  const matched = t > 2.2;
  link(w, ana, market, t);
  link(w, market, ben, t);
  person(w, ana, 0, "Ana");
  person(w, ben, 1, "Ben");
  computer(w, market, XRP, matched ? words("✓", GREEN, "#ffffff", 28) : working(t), { scale: 1.9, island: 4.6 });
  tag(w, market, "XRP Ledger", undefined, 96);
  send(w, ana, market, t, 0.5, 1.7, "10 XRP", "main");
  send(w, ben, market, t, 0.7, 1.9, "15 dollars", "good");
  card(w, 320, 84, 280, "Offers", [
    { text: matched ? "Ana sells 10 XRP ✓" : "Ana sells 10 XRP", color: matched ? GREEN : undefined },
    { text: matched ? "Ben buys 10 XRP ✓" : "Ben buys 10 XRP", color: matched ? GREEN : undefined },
  ]);
  send(w, market, ana, t, 2.8, 4.1, "15 dollars", "good");
  send(w, market, ben, t, 2.8, 4.1, "10 XRP", "main");
}

function escrow(w: World, t: number) {
  const ana = spot(w, t, 96, 262);
  const safe = spot(w, t, 320, 236, 1);
  const ben = spot(w, t, 548, 262, 2);
  const open = t > 3.4;
  link(w, ana, safe, t);
  link(w, safe, ben, t);
  person(w, ana, 0, "Ana");
  person(w, ben, 1, "Ben");
  pool(w, safe, t > 1.6 && t < 3.8 ? 1 : 0, "Escrow");
  send(w, ana, safe, t, 0.3, 1.6, "500 XRP", "gold");
  if (t > 1.6) icon(w, at(safe, 4.8), open ? "open" : "locked", open ? GREEN : PURPLE, 1.15);
  card(w, 320, 66, 230, "Opens on March 1", [{ text: `Today: ${t < 1.8 ? "January 1" : t < 2.6 ? "February 1" : "March 1"}`, color: open ? GREEN : undefined }]);
  send(w, safe, ben, t, 3.8, 5.1, "500 XRP", "gold");
}

/** What the XRP Ledger does. The words are in ../index.ts. */
export const drawXrp = lesson(payments, consensus, burnedCost, supply, bridge, exchange, escrow);
