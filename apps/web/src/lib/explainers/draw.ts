import type { Ctx } from "./world";

/** Paints the scene at `t` seconds on a 640 × 400 sheet. */
export type DrawFrame = (c: Ctx, t: number, font: string) => void;

/** One entry per explainer (../explainers/index.ts) and lesson (../learn/lessons.ts). Loaded in the browser, only on the page that needs it. */
const DRAWINGS: Record<string, () => Promise<DrawFrame>> = {
  bitcoin: () => import("./scenes/bitcoin").then((m) => m.drawBitcoin),
  ethereum: () => import("./scenes/ethereum").then((m) => m.drawEthereum),
  chainlink: () => import("./scenes/chainlink").then((m) => m.drawChainlink),
  "what-is-a-blockchain": () => import("./scenes/blockchain").then((m) => m.drawBlockchain),
  "blocks-and-transactions": () => import("./scenes/transactions").then((m) => m.drawTransactions),
  "nodes-and-validators": () => import("./scenes/validators").then((m) => m.drawValidators),
  "wallets-and-keys": () => import("./scenes/wallets").then((m) => m.drawWallets),
  "coins-and-tokens": () => import("./scenes/tokens").then((m) => m.drawTokens),
  "smart-contracts": () => import("./scenes/contracts").then((m) => m.drawContracts),
  "gas-fees": () => import("./scenes/gas").then((m) => m.drawGas),
  "layer-1-and-layer-2": () => import("./scenes/layers").then((m) => m.drawLayers),
};

export const loadDrawing = (id: string): Promise<DrawFrame> | undefined => DRAWINGS[id]?.();
