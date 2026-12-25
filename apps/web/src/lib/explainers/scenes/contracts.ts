import { ease, pop } from "../time";
import type { World } from "../world";
import { PEOPLE, at, card, code, computer, icon, lesson, link, person, say, send, spot, tag, words, type Spot } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, TEAL, TEAL_DARK, YELLOW } from "./shared";

function contract(w: World, s: Spot, o: { bug?: boolean; done?: boolean; scale?: number; name?: string } = {}) {
  const { bug, done, scale = 2, name = "Smart contract" } = o;
  computer(w, s, done ? GREEN : PURPLE, code(bug), { scale, island: 4.6, top: "#d9d2ff" });
  tag(w, s, name, PURPLE_DARK, 96);
}

function smartContract(w: World, t: number) {
  const ana = spot(w, t, 110, 268);
  const program = spot(w, t, 340, 252, 2);
  link(w, ana, program, t);
  person(w, ana, 0, "Ana");
  contract(w, program, { done: t > 2.6 && t < 3.6 });
  card(w, 512, 104, 200, "The rule", [{ text: "If 5 arrives," }, { text: "send the ticket" }], { scale: pop(t, 0.4) });
  send(w, ana, program, t, 1, 2.4, "5", "gold");
  say(w, program, t, 2.6, "Rule met ✓", "good", { h: 5.4, until: 3.7 });
  send(w, program, ana, t, 3.6, 4.9, "Ticket", "main");
  say(w, ana, t, 4.9, "Got it ✓", "good");
}

function vending(w: World, t: number) {
  const ana = spot(w, t, 130, 268);
  const machine = spot(w, t, 460, 262, 2);
  const [x, y] = machine.g;
  link(w, ana, machine, t);
  person(w, ana, 0, "Ana");
  w.lift(machine.z, () => {
    w.island(x, y, 5, "#d9d2ff", "#9d8fe6");
    w.add(x + y, (c) => {
      w.box(c, [x - 1, y - 1.5, 0], 2, 3, 5.4, PURPLE);
      const front = x + 1;
      w.face(c, [[front, y + 1.3, 1.5], [front, y - 0.5, 1.5], [front, y - 0.5, 5], [front, y + 1.3, 5]], "#ffffff");
      PEOPLE.concat(TEAL, YELLOW, GREEN).forEach((color, i) => {
        const [a, z] = [y + 1.05 - (i % 2) * 0.85, 4.1 - Math.floor(i / 2) * 1.1];
        w.face(c, [[front, a, z], [front, a - 0.55, z], [front, a - 0.55, z + 0.65], [front, a, z + 0.65]], color);
      });
      w.face(c, [[front, y - 0.75, 3], [front, y - 1.25, 3], [front, y - 1.25, 4], [front, y - 0.75, 4]], "#ffd45e");
      w.face(c, [[front, y + 1.1, 0.4], [front, y - 0.4, 0.4], [front, y - 0.4, 1], [front, y + 1.1, 1]], "#2f2470");
    });
  });
  tag(w, machine, "Price: 5", undefined, 100);
  send(w, ana, machine, t, 0.5, 1.6, "2", "ask");
  say(w, machine, t, 1.6, "Not enough ✕", "bad", { h: 7, until: 2.6 });
  send(w, ana, machine, t, 2.6, 3.7, "5", "gold");
  say(w, machine, t, 3.7, "Correct ✓", "good", { h: 7 });
  send(w, machine, ana, t, 4, 5.1, "Item", "main");
}

function noMiddleman(w: World, t: number) {
  const ana = spot(w, t, 100, 268);
  const program = spot(w, t, 320, 222, 1);
  const ben = spot(w, t, 540, 268, 2);
  link(w, ana, program, t);
  link(w, program, ben, t);
  person(w, ana, 0, "Ana");
  person(w, ben, 2, "Ben");
  contract(w, program, { done: t > 2.4 });
  send(w, ana, program, t, 0.6, 2, "5 LINK", "gold");
  send(w, ben, program, t, 0.9, 2.3, "9 UNI", "teal");
  say(w, program, t, 2.4, "Both are here ✓", "good", { h: 5.4 });
  send(w, program, ben, t, 3.3, 4.6, "5 LINK", "gold");
  send(w, program, ana, t, 3.3, 4.6, "9 UNI", "teal");
  say(w, ana, t, 4.6, "9 UNI ✓", "good");
  say(w, ben, t, 4.6, "5 LINK ✓", "good");
}

function apps(w: World, t: number) {
  const program = spot(w, t, 320, 214);
  const list = [["Lending", "%", 116, 128, "#ff8a73"], ["Trading", "$", 524, 128, "#6f9bff"], ["Games", "★", 116, 290, "#ffc24a"], ["Digital art", "◆", 524, 290, TEAL]] as const;
  list.forEach(([name, sign, x, y, color], i) => {
    const start = 0.6 + i * 0.7;
    const s = spot(w, t, x, y, i * 1.5, -20 * (1 - ease(t, start, start + 0.7)));
    if (t <= start) return;
    link(w, program, s, t, { h: 0.8, v: ease(t, start + 0.7, start + 1.1) });
    computer(w, s, color, words(sign, PURPLE_DARK, "#ffffff", 24), { scale: 1.4, island: 3.4 });
    tag(w, s, name, PURPLE_DARK, 76, ease(t, start + 0.6, start + 0.9));
  });
  contract(w, program, { name: "Smart contracts" });
}

function hardToChange(w: World, t: number) {
  const dev = spot(w, t, 126, 262);
  const program = spot(w, t, 460, 248, 2);
  link(w, dev, program, t);
  person(w, dev, 1, "Developer");
  contract(w, program, { bug: t > 0.8 });
  icon(w, at(program, 6), "locked", PURPLE, 1.1 * pop(t, 0.3));
  say(w, dev, t, 0.8, "I see a mistake", "ask", { until: 2 });
  send(w, dev, program, t, 2, 3.4, "Fix line 3", "ask");
  say(w, program, t, 3.5, "Can’t change ✕", "bad", { h: 7.6 });
}

function oracles(w: World, t: number) {
  const program = spot(w, t, 120, 258);
  const oracle = spot(w, t, 330, 200, 1);
  const outside = spot(w, t, 540, 258, 2);
  link(w, program, oracle, t);
  link(w, oracle, outside, t);
  contract(w, program, { done: t > 4.6 });
  computer(w, oracle, TEAL, words(t > 2.9 ? "$" : "…", TEAL_DARK, "#ffffff", 22), { scale: 1.6, island: 3.8, top: "#c9f2e6" });
  computer(w, outside, "#6f9bff", words("www", "#2b4fae"), { scale: 1.5, island: 3.4 });
  tag(w, oracle, "Oracle", TEAL_DARK, 86);
  tag(w, outside, "Outside data", "#2b4fae", 80);
  say(w, program, t, 0.5, "Price of ETH?", "ask", { h: 5.4, until: 3 });
  send(w, outside, oracle, t, 1.6, 2.9, "$3,000", "gold");
  send(w, oracle, program, t, 3.2, 4.5, "$3,000", "teal");
  say(w, program, t, 4.6, "Got it ✓", "good", { h: 5.4 });
}

export const drawContracts = lesson(smartContract, vending, noMiddleman, apps, hardToChange, oracles);
