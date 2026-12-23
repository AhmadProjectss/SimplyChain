import { getSupply } from "@/lib/market/coingecko";
import { getDexVolume, getFees, getStablecoins, getTvl } from "@/lib/data/defillama";
import { getRepoActivity } from "@/lib/data/github";
import { getDailyTransactions } from "@/lib/data/blockchair";
import type { Project } from "@/lib/projects";
import { buildScorecard, type Scorecard } from "./index";

/** Fetches every input the scorecard needs (each cached by its own source) and builds it. */
export async function loadScorecard(project: Project): Promise<Scorecard> {
  const [supply, fees, tvl, activity, dex, stablecoins, transactions] = await Promise.all([
    getSupply(project.coingeckoId),
    getFees(project.defillamaFees),
    getTvl(project.defillamaChain),
    getRepoActivity(project.github),
    getDexVolume(project.defillamaChain),
    getStablecoins(project.defillamaChain),
    getDailyTransactions(project.coingeckoId),
  ]);
  return buildScorecard({ project, supply, fees, tvl, activity, dex, stablecoins, transactions });
}
