import { arc, ease, pop } from "../time";
import type { World } from "../world";
import { BLUE, at, balance, card, chainIsland, code, computer, icon, lesson, link, person, phone, say, send, spot, tag, token } from "./props";
import { GREEN, PURPLE, RED } from "./shared";

function wallet(w: World, t: number) {
  const app = spot(w, t, 140, 250);
  const chain = spot(w, t, 470, 236, 2);
  link(w, app, chain, t);
  phone(w, app, balance(t > 3.6 ? "5" : "…"));
  tag(w, app, "Wallet app");
  chainIsland(w, chain, "Blockchain");
  token(w, at(chain, 4.2), "ETH", BLUE, 1.1 * pop(t, 0.5));
  say(w, chain, t, 1, "Your coins are here", "main", { h: 6.2 });
  send(w, chain, app, t, 2.2, 3.6, "You have 5", "good");
  say(w, app, t, 3.8, "Shows 5", "good", { h: 4.2 });
}

function address(w: World, t: number) {
  const ana = spot(w, t, 116, 262);
  const ben = spot(w, t, 524, 262, 2);
  link(w, ana, ben, t);
  phone(w, ana, balance(t > 4.7 ? "+5" : "0"));
  tag(w, ana, "Ana");
  person(w, ben, 2, "Ben");
  card(w, 320, 104, 200, "Ana’s address", [{ text: "0x71C…9A3f" }], { scale: pop(t, 0.4) });
  send(w, ana, ben, t, 1, 2.5, "0x71C…9A3f", "main");
  send(w, ben, ana, t, 3.2, 4.7, "5 coins", "gold");
  say(w, ana, t, 4.7, "Received ✓", "good", { h: 4.2 });
}

function privateKey(w: World, t: number) {
  const you = spot(w, t, 130, 146);
  const stranger = spot(w, t, 130, 304, 1.5);
  const chain = spot(w, t, 480, 240, 3);
  const opened = t > 4.3;
  link(w, you, chain, t);
  link(w, stranger, chain, t);
  phone(w, you, balance("5"));
  tag(w, you, "You");
  computer(w, stranger, "#b4aecb", code());
  tag(w, stranger, "A stranger");
  chainIsland(w, chain, "Your coins");
  icon(w, at(chain, 3.6), opened ? "open" : "locked", opened ? GREEN : PURPLE, 1.15);
  send(w, stranger, chain, t, 0.6, 1.9, "Send 5 to me", "ask");
  say(w, chain, t, 2, "No key ✕", "bad", { h: 5.4, until: 3 });
  const v = ease(t, 2.9, 4.3);
  if (v < 1) icon(w, arc(at(you, 4.6), at(chain, 3.6), v, 1.5), "key", PURPLE, pop(t, 0.3));
  say(w, chain, t, 4.5, "Right key ✓", "good", { h: 5.4 });
}

function recoveryPhrase(w: World, t: number) {
  const old = spot(w, t, 110, 262);
  const fresh = spot(w, t, 530, 262, 2);
  const words = spot(w, t, 320, 200, 1);
  const lost = t > 1.6;
  const back = t > 4.2;
  phone(w, old, lost ? () => {} : balance("5"), lost ? "#b4aecb" : PURPLE);
  tag(w, old, "Old phone");
  phone(w, fresh, balance(back ? "5" : "0"));
  tag(w, fresh, "New phone");
  card(w, 320, 116, 250, "Recovery phrase", [{ text: "1 river   2 apple   3 moon" }, { text: "4 stone   5 cloud   6 …" }], { scale: pop(t, 0.4) });
  say(w, old, t, 1.6, "Lost ✕", "bad", { h: 4.2 });
  send(w, words, fresh, t, 2.8, 4.2, "12 words", "gold", { h: 0.4 });
  say(w, fresh, t, 4.2, "Coins are back ✓", "good", { h: 4.2 });
}

function neverShare(w: World, t: number) {
  const you = spot(w, t, 126, 250);
  const scammer = spot(w, t, 510, 250, 2);
  link(w, you, scammer, t);
  phone(w, you, balance("5"));
  tag(w, you, "You");
  computer(w, scammer, RED, code());
  tag(w, scammer, "Fake “support”", "#b3261e");
  send(w, scammer, you, t, 0.6, 2.3, "Send me your 12 words", "ask", { h: 3 });
  say(w, you, t, 2.5, "Never", "main", { h: 6.2, scale: 1 });
  icon(w, at(you, 5), "locked", GREEN, pop(t, 2.9));
  say(w, scammer, t, 3.8, "Can’t get in ✕", "bad");
}

function whoHoldsTheKey(w: World, t: number) {
  const exchange = spot(w, t, 170, 226);
  const own = spot(w, t, 480, 236, 2);
  const [x, y] = exchange.g;
  w.lift(exchange.z, () => {
    w.island(x, y, 5, "#d9d2ff", "#9d8fe6");
    w.bank(x, y);
  });
  phone(w, own, balance("5"));
  icon(w, at(exchange, 5), "key", PURPLE, pop(t, 0.6));
  icon(w, at(own, 5), "key", PURPLE, pop(t, 1));
  tag(w, exchange, "The company has the key", undefined, 104);
  tag(w, own, "Only you have the key", undefined, 94);
  say(w, exchange, t, 2.4, "Can freeze access", "bad", { h: 6.8 });
  say(w, own, t, 3.4, "Lose it, lose the coins", "gold", { h: 6.8 });
  w.label("Exchange", 170, 60, "#4a3f9e");
  w.label("Your own wallet", 480, 60, "#4a3f9e");
}

export const drawWallets = lesson(wallet, address, privateKey, recoveryPhrase, neverShare, whoHoldsTheKey);
