import type { Ctx } from "./world";

/** Paints the scene at `t` seconds on a 640 × 400 sheet. */
export type DrawFrame = (c: Ctx, t: number, font: string) => void;

/** One entry per explainer in index.ts. Loaded in the browser, only on the page that needs it. */
const DRAWINGS: Record<string, () => Promise<DrawFrame>> = {
  chainlink: () => import("./scenes/chainlink").then((m) => m.drawChainlink),
};

export const loadDrawing = (id: string): Promise<DrawFrame> | undefined => DRAWINGS[id]?.();
