import { cache } from "react";
import { cacheLife } from "@/lib/cache";
import { getSupply, getSupplyGrowth, type Growth } from "@/lib/market/coingecko";
import {
  getDexVolume,
  getFees,
  getStablecoins,
  getTvl,
  type DexVolumeInfo,
  type FeesInfo,
  type StablecoinInfo,
  type TvlInfo,
} from "@/lib/data/defillama";
import { getRepoActivity, type RepoActivity } from "@/lib/data/github";
import { getDailyTransactions, type TxInfo } from "@/lib/data/blockchair";
import type { Project } from "@/lib/projects";
import { readSavedItems } from "@/lib/saved";
import { buildScorecard, type Scorecard } from "./index";

/** Everything the scorecard needs besides the market data. Null means unknown or unavailable. */
export type ScoreInputs = {
  growth: Growth | null;
  fees: FeesInfo | null;
  tvl: TvlInfo | null;
  activity: RepoActivity | null;
  dex: DexVolumeInfo | null;
  stablecoins: StablecoinInfo | null;
  transactions: TxInfo | null;
};

/** What the daily job saves: each input with the time it was collected, as one may be older than the others. */
export type SavedInputs = { [K in keyof ScoreInputs]?: { value: NonNullable<ScoreInputs[K]>; at: string } };

export type LoadedScorecard = Scorecard & {
  /** When the oldest of the saved inputs was collected; null when they were fetched just now. */
  collectedAt: string | null;
};

/** Asks every source at once. Takes seconds, so pages use what the daily job saved instead. */
export async function collectInputs(project: Project): Promise<ScoreInputs> {
  const [growth, fees, tvl, activity, dex, stablecoins, transactions] = await Promise.all([
    getSupplyGrowth(project.coingeckoId),
    getFees(project.defillamaFees),
    getTvl(project.defillamaChain),
    getRepoActivity(project.github),
    getDexVolume(project.defillamaChain),
    getStablecoins(project.defillamaChain),
    getDailyTransactions(project.coingeckoId),
  ]);
  return { growth, fees, tvl, activity, dex, stablecoins, transactions };
}

async function savedInputs(id: string): Promise<SavedInputs | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 86_400 });
  const key = `inputs:${id}`;
  return (await readSavedItems<SavedInputs>([key])).get(key)?.data ?? null;
}

/**
 * The scorecard, from the inputs saved by the daily job; collected live when there are none yet.
 * Shared within one page view, so several sections can ask for it.
 */
export const loadScorecard = cache(async (project: Project): Promise<LoadedScorecard> => {
  const saved = await savedInputs(project.coingeckoId).catch((err: Error) => {
    console.warn(`[saved] ${project.coingeckoId} inputs unavailable:`, err.message);
    return null;
  });
  const inputs: ScoreInputs = saved
    ? {
        growth: saved.growth?.value ?? null,
        fees: saved.fees?.value ?? null,
        tvl: saved.tvl?.value ?? null,
        activity: saved.activity?.value ?? null,
        dex: saved.dex?.value ?? null,
        stablecoins: saved.stablecoins?.value ?? null,
        transactions: saved.transactions?.value ?? null,
      }
    : await collectInputs(project);
  const { growth, ...rest } = inputs;
  const supply = await getSupply(project.coingeckoId, growth);
  const times = Object.values(saved ?? {}).map((s) => s.at).sort();
  return { ...buildScorecard({ project, supply, ...rest }), collectedAt: times[0] ?? null };
});
