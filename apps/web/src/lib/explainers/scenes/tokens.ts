import { ease, lerp, pop } from "../time";
import { faded, type World } from "../world";
import { BLUE, ORANGE, at, chainIsland, computer, glassBox, lesson, link, person, record, say, send, sky, spot, tag, token } from "./props";
import { GREEN, PURPLE, PURPLE_DARK, TEAL, TEAL_DARK } from "./shared";

const PINK = "#e0559a";

function coin(w: World, t: number) {
  const bitcoin = spot(w, t, 170, 236);
  const ethereum = spot(w, t, 470, 236, 2);
  chainIsland(w, bitcoin, "Bitcoin", { color: ORANGE, size: 6 });
  chainIsland(w, ethereum, "Ethereum", { size: 6 });
  token(w, at(bitcoin, 4.6), "BTC", ORANGE, 1.5 * pop(t, 0.8));
  token(w, at(ethereum, 4.6), "ETH", BLUE, 1.5 * pop(t, 1.6));
  say(w, bitcoin, t, 2.4, "Its own coin", "ask", { h: 7 });
  say(w, ethereum, t, 2.8, "Its own coin", "ask", { h: 7 });
}

function coinUse(w: World, t: number) {
  const ana = spot(w, t, 106, 268);
  const chain = spot(w, t, 320, 220, 1);
  const validator = spot(w, t, 534, 268, 2);
  link(w, ana, chain, t);
  link(w, chain, validator, t);
  person(w, ana, 0, "Ana");
  chainIsland(w, chain, "Ethereum");
  computer(w, validator, TEAL, record(4, TEAL), { top: "#c9f2e6" });
  tag(w, validator, "Validator", TEAL_DARK);
  send(w, ana, chain, t, 0.7, 2.2, "Fee in ETH", "gold");
  say(w, chain, t, 2.3, "Fee paid ✓", "good", { h: 3, until: 3.2 });
  send(w, chain, validator, t, 3.2, 4.6, "ETH", "gold");
  say(w, validator, t, 4.6, "Reward ✓", "good");
}

function tokens(w: World, t: number) {
  const chain = spot(w, t, 320, 270, 1);
  chainIsland(w, chain, "Ethereum", { size: 7, dy: 116 });
  token(w, at(chain, 3.4), "ETH", BLUE, 1.2);
  w.label("The coin", 262, 178, PURPLE_DARK);
  const list = [["LINK", "#2f62d9", 130, 168], ["UNI", PINK, 320, 92], ["AAVE", "#8a63d2", 510, 168]] as const;
  list.forEach(([name, color, x, y], i) => {
    const s = spot(w, t, x, y, i * 1.7);
    const start = 1 + i * 0.7;
    link(w, s, chain, t, { h: 0.4, v: ease(t, start, start + 0.6) });
    token(w, at(s), name, color, 1.35 * pop(t, start));
  });
  w.label("Tokens", 130, 206, PURPLE_DARK, ease(t, 1, 1.4));
  w.label("Tokens", 510, 206, PURPLE_DARK, ease(t, 2.4, 2.8));
}

function stablecoin(w: World, t: number) {
  const left = spot(w, t, 180, 306);
  const right = spot(w, t, 460, 306, 2);
  const line = 172;
  for (const s of [left, right]) w.lift(s.z, () => w.island(...s.g, 4, "#d9d2ff", "#9d8fe6"));
  w.addBack((c) => {
    c.strokeStyle = PURPLE;
    c.lineWidth = 2;
    c.setLineDash([8, 8]);
    c.beginPath();
    c.moveTo(330, line);
    c.lineTo(590, line);
    c.stroke();
  });
  w.label("$1", 610, line + 6, PURPLE);
  // One price swings, the other stays on the line until it slips
  const slip = ease(t, 4.2, 4.8);
  token(w, sky(w, 180, line + Math.sin(t * 1.9) * 58 + Math.sin(t * 4.3) * 14), "ETH", BLUE, 1.4);
  token(w, sky(w, 460, line + Math.sin(t * 3) * 2 + slip * 56), "USD", GREEN, 1.4);
  w.bubble(sky(w, 460, line - 30), "Stays near $1", GREEN, "#ffffff", 0.9 * pop(t, 1), 1 - ease(t, 4, 4.2));
  w.bubble(sky(w, 460, line - 12), "Can still fail", "#e5484d", "#ffffff", 0.9 * pop(t, 4.6));
  tag(w, left, "Most coins", undefined, 84);
  tag(w, right, "Stablecoin", undefined, 84);
}

function nft(w: World, t: number) {
  const left = spot(w, t, 170, 276);
  const right = spot(w, t, 470, 276, 2);
  for (const s of [left, right]) w.lift(s.z, () => w.island(...s.g, 5, "#d9d2ff", "#9d8fe6"));
  [98, 170, 242].forEach((x, i) => token(w, sky(w, x, 196 + Math.sin(t + i) * 4), "UNI", PINK, 1.2 * pop(t, 0.4 + i * 0.3)));
  w.label("=", 134, 202, PURPLE_DARK, ease(t, 1.4, 1.7));
  w.label("=", 206, 202, PURPLE_DARK, ease(t, 1.4, 1.7));
  w.bubble(sky(w, 170, 156), "All the same", "#ffffff", "#3b2f8f", 0.9 * pop(t, 1.6));
  const size = pop(t, 2.4);
  w.addTop((c) =>
    faded(c, size > 0 ? 1 : 0, () => {
      c.translate(470, 186 + Math.sin(t + 1) * 4);
      c.scale(size, size);
      c.fillStyle = "#ffcb45";
      c.fillRect(-52, -44, 104, 88);
      c.fillStyle = "#8fd3ff";
      c.fillRect(-44, -36, 88, 72);
      c.fillStyle = "#ff8a73";
      c.beginPath();
      c.arc(20, -12, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = PURPLE;
      c.beginPath();
      c.moveTo(-44, 36);
      c.lineTo(-14, -12);
      c.lineTo(10, 20);
      c.lineTo(22, 8);
      c.lineTo(44, 36);
      c.closePath();
      c.fill();
    }),
  );
  w.bubble(sky(w, 470, 134), "One of a kind", PURPLE, "#ffffff", 0.9 * pop(t, 3.2));
  tag(w, left, "Tokens", undefined, 96);
  tag(w, right, "NFT", undefined, 96);
}

function supply(w: World, t: number) {
  const left = spot(w, t, 170, 250);
  const right = spot(w, t, 470, 250, 2);
  const count = (most: number, to: number) => Math.floor(lerp(2, most, ease(t, 0.4, to)));
  for (const [s, color] of [[left, "#ffe3c9"], [right, "#cfd9fb"]] as const) w.lift(s.z, () => w.island(...s.g, 5, color, "#a99ce6", s.g[0] + s.g[1] - 5));
  w.lift(left.z, () => glassBox(w, ...left.g, 2.6, 2.9, () => w.coins(...left.g, count(8, 3)), ORANGE, 0.12));
  w.lift(right.z, () => w.coins(...right.g, count(14, 6)));
  say(w, left, t, 3.2, "Full: 21 million", "gold", { h: 4.8 });
  say(w, right, t, 4.2, "No fixed limit", "ask", { h: 6.4 });
  tag(w, left, "Bitcoin", "#8f5520", 98);
  tag(w, right, "Ethereum", "#3f55a8", 98);
}

export const drawTokens = lesson(coin, coinUse, tokens, stablecoin, nft, supply);
