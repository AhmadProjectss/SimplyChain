import type { Ctx } from "./world";

/** Paints the scene at `t` seconds on a 640 × 400 sheet. */
export type DrawFrame = (c: Ctx, t: number, font: string) => void;

/** One entry per explainer (../explainers/index.ts) and lesson (../learn/lessons.ts). Loaded in the browser, only on the page that needs it. */
const DRAWINGS: Record<string, () => Promise<DrawFrame>> = {
  chainlink: () => import("./scenes/chainlink").then((m) => m.drawChainlink),
  "what-is-a-blockchain": () => import("./scenes/blockchain").then((m) => m.drawBlockchain),
};

export const loadDrawing = (id: string): Promise<DrawFrame> | undefined => DRAWINGS[id]?.();
