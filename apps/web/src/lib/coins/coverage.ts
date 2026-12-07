import { fetchCategoryIds, fetchTopMarkets } from "@/lib/market/coingecko";
import type { MarketSnapshot } from "@/lib/market/types";
import { projectByCoingeckoId } from "@/lib/projects";

/**
 * What SimplyChain covers: the 70 largest coins by market cap, refreshed with the market data.
 * Stablecoins are skipped (they track a currency, so there's no project to research).
 * To skip another kind of coin, add its CoinGecko category id below.
 */
export const COVERAGE_SIZE = 70;
export const EXCLUDED_CATEGORIES = ["stablecoins"];

export type CoveredCoin = MarketSnapshot & { slug: string; coverageRank: number };

/** The covered coins in market-cap order, or `null` if CoinGecko is unavailable. */
export async function getCoverage(): Promise<CoveredCoin[] | null> {
  try {
    const [top, ...excludedLists] = await Promise.all([
      fetchTopMarkets(),
      ...EXCLUDED_CATEGORIES.map((c) => fetchCategoryIds(c)),
    ]);
    const excluded = new Set(excludedLists.flat());
    return top
      .filter((m) => !excluded.has(m.id) && (m.marketCapUsd ?? 0) > 0)
      .slice(0, COVERAGE_SIZE)
      .map((m, i) => ({ ...m, slug: projectByCoingeckoId(m.id)?.slug ?? m.id, coverageRank: i + 1 }));
  } catch (err) {
    console.warn("[coverage] list unavailable:", (err as Error).message);
    return null;
  }
}

/** Whether a CoinGecko id is covered. `null` when we can't tell right now (provider down). */
export async function isCovered(coingeckoId: string): Promise<boolean | null> {
  const coverage = await getCoverage();
  return coverage ? coverage.some((c) => c.id === coingeckoId) : null;
}
