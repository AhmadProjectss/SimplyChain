import { ease } from "../time";
import type { World } from "../world";
import { BLUE, ORANGE, at, ballot, blockBox, card, chainIsland, computer, icon, lesson, link, meter, network, person, record, say, send, spot, staker, tag, words } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, RED, TEAL } from "./shared";

const OFF = "#a9a4bd";

function wholeApps(w: World, t: number) {
  const company = spot(w, t, 136, 236);
  const nodes = [spot(w, t, 466, 130, 1), spot(w, t, 384, 268, 2), spot(w, t, 554, 268, 3)];
  const down = t > 1.8;
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) link(w, nodes[a], nodes[b], t, { h: 0.8 });
  computer(w, company, down ? OFF : ORANGE, words(down ? "×" : "App", down ? RED : PURPLE_DARK, "#ffffff", 16), { scale: 1.9, island: 4.6 });
  tag(w, company, "A company’s server", undefined, 98);
  say(w, company, t, 1.9, "App is down", "bad", { h: 5.4 });
  nodes.forEach((s, i) => {
    const off = i === 1 && t > 3.2;
    computer(w, s, off ? OFF : BLUE, words(off ? "×" : "App", off ? RED : PURPLE_DARK, "#ffffff", 16), { scale: 1.4, island: 3.4, top: "#cfe3ff" });
  });
  w.label("Internet Computer", 470, 356, PURPLE_DARK);
  say(w, nodes[1], t, 3.3, "One is down", "bad", { h: 4.1 });
  say(w, nodes[0], t, 4, "App still works ✓", "good", { h: 4.1 });
}

function canister(w: World, t: number) {
  const box = spot(w, t, 300, 250);
  const visitor = spot(w, t, 544, 262, 1);
  const drops = [0.4, 1.2, 2].map((s) => ease(t, s, s + 0.6));
  link(w, box, visitor, t);
  blockBox(w, box, drops, 0);
  tag(w, box, "Canister", undefined, 108);
  person(w, visitor, 1, "Visitor");
  card(w, 128, 118, 180, "Inside", ["Code", "Data", "Web page"].map((text, i) => ({ text: drops[i] >= 1 ? `${text} ✓` : text, color: drops[i] >= 1 ? GREEN : "#a9a4c9" })));
  send(w, visitor, box, t, 2.8, 3.7, "Open", "ask");
  send(w, box, visitor, t, 3.8, 4.8, "Web page", "teal");
  say(w, visitor, t, 4.9, "It loads ✓", "good");
}

function subnets(w: World, t: number) {
  const fresh = ease(t, 2.6, 3.4);
  const places = [spot(w, t, 122, 168), spot(w, t, 320, 252, 1), spot(w, t, 520, 168, 2, 22 * (1 - fresh))];
  places.forEach((s, i) => {
    if (i === 2 && fresh <= 0) return;
    chainIsland(w, s, i === 2 && fresh < 1 ? "" : `Subnet ${i + 1}`, { size: 6.2, color: [BLUE, TEAL, PURPLE][i] });
    if (i < 2) for (const k of [0, 1, 2]) say(w, s, t, 0.4 + k * 1.7 + i * 0.2, ["App A", "App B"][i] + " runs", "ask", { h: 4.4, until: 1.6 + k * 1.7 + i * 0.2 });
  });
  say(w, places[2], t, 3.5, "More room ✓", "good", { h: 4.4 });
}

function replication(w: World, t: number) {
  const CHEAT = 2;
  const changed = t > 1.8 && t < 4.2;
  const spots = network(w, t, {
    screen: (i) => words(i === CHEAT && changed ? "99" : "42", i === CHEAT && changed ? RED : PURPLE_DARK, "#ffffff", 22),
    color: (i) => (i === CHEAT && changed ? RED : BLUE),
  });
  say(w, spots[CHEAT], t, 1.9, "Changes the data", "bad", { h: 3.9, until: 3 });
  spots.forEach((s, i) => i !== CHEAT && say(w, s, t, 2.8 + i * 0.1, "We have 42", "good", { h: 3.9, scale: 0.8 }));
  say(w, spots[CHEAT], t, 3.2, "Rejected ✕", "bad", { h: 3.9, until: 4.2 });
  say(w, spots[CHEAT], t, 4.4, "Back to 42 ✓", "good", { h: 3.9, scale: 0.8 });
}

function cycles(w: World, t: number) {
  const maker = spot(w, t, 100, 266);
  const app = spot(w, t, 324, 258, 1);
  const user = spot(w, t, 548, 266, 2);
  link(w, maker, app, t);
  link(w, app, user, t);
  person(w, maker, 0, "App maker");
  blockBox(w, app, [1, 1, 1], 0);
  tag(w, app, "App", undefined, 108);
  person(w, user, 2, "User");
  send(w, maker, app, t, 0.3, 1.5, "ICP → cycles", "gold");
  for (const k of [0, 1]) {
    send(w, user, app, t, 1.7 + k * 1.45, 2.4 + k * 1.45, "Click", "ask");
    send(w, app, user, t, 2.4 + k * 1.45, 3.1 + k * 1.45, "Result", "teal");
  }
  const left = 0.15 + 0.8 * ease(t, 1.5, 1.9) - 0.2 * ease(t, 2.4, 2.8) - 0.2 * ease(t, 3.85, 4.25);
  meter(w, 324, 54, 200, "Cycles left", left, { color: "#ffc24a" });
  say(w, user, t, 4.6, "No fee for me", "good");
}

function chainFusion(w: World, t: number) {
  const nodes = [spot(w, t, 92, 140), spot(w, t, 92, 300, 1), spot(w, t, 262, 222, 2)];
  const bitcoin = spot(w, t, 516, 228, 3);
  const signed = t > 2.6;
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) link(w, nodes[a], nodes[b], t, { h: 0.8 });
  link(w, nodes[2], bitcoin, t);
  nodes.forEach((s, i) => {
    computer(w, s, BLUE, record(4, TEAL), { top: "#cfe3ff" });
    if (!signed) icon(w, at(s, 4.4), "key", [PURPLE, TEAL, ORANGE][i], 0.85);
  });
  for (const i of [0, 1]) send(w, nodes[i], nodes[2], t, 1, 2.4, "Part of the key", "main", { h: 0.8, scale: 0.75 });
  chainIsland(w, bitcoin, "Bitcoin", { color: ORANGE, size: 6.2 });
  w.label("Internet Computer", 176, 384, PURPLE_DARK);
  say(w, nodes[2], t, 2.7, "Signed ✓", "good", { h: 4, until: 3.4 });
  send(w, nodes[2], bitcoin, t, 3.2, 4.6, "Send 0.1 BTC", "gold");
  say(w, bitcoin, t, 4.7, "Accepted ✓", "good", { h: 4.4 });
}

const governance = (w: World, t: number) =>
  ballot(w, t, {
    voter: (s) => staker(w, s, record(4, TEAL), { count: 4 }),
    question: "Update the network?",
    before: "v1",
    after: "v2",
    name: "Internet Computer",
  });

/** What the Internet Computer does. The words are in ../index.ts. */
export const drawIcp = lesson(wholeApps, canister, subnets, replication, cycles, chainFusion, governance);
