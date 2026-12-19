import { projectByCoingeckoId } from "@/lib/projects";
import { savedCoins } from "@/lib/weekly-data";
import { getCoverage } from "./coverage";

/** One row of the /projects directory. Market fields are null when the provider is unavailable. */
export type DirectoryRow = {
  slug: string;
  coingeckoId: string;
  name: string;
  ticker: string;
  category: string | null;
  reviewed: boolean; // has hand-written SimplyChain text
  rank: number;
  image: string | null;
  priceUsd: number | null;
  change24hPct: number | null;
  marketCapUsd: number | null;
};

export type Directory = { rows: DirectoryRow[]; live: boolean };

/**
 * Every covered coin, in market-cap order.
 * - Live: the coverage list with today's prices (one cached call).
 * - Categories come from the reviewed projects, then from the weekly data job, which looks up every coin's profile:
 *   doing that here would mean 70 rate-limited calls on a page view.
 * - If the market data is unavailable: last week's coin list from the weekly file, without prices.
 */
export async function getDirectory(): Promise<Directory> {
  const saved = savedCoins();
  const savedCategory = new Map(saved.map((c) => [c.coingeckoId, c.category]));
  const categoryOf = (id: string) => projectByCoingeckoId(id)?.category ?? savedCategory.get(id) ?? null;

  const coverage = await getCoverage();
  if (coverage) {
    return {
      live: true,
      rows: coverage.map((c) => ({
        slug: c.slug,
        coingeckoId: c.id,
        name: projectByCoingeckoId(c.id)?.name ?? c.name,
        ticker: projectByCoingeckoId(c.id)?.ticker ?? c.symbol,
        category: categoryOf(c.id),
        reviewed: !!projectByCoingeckoId(c.id),
        rank: c.coverageRank,
        image: c.image,
        priceUsd: c.priceUsd,
        change24hPct: c.change24hPct,
        marketCapUsd: c.marketCapUsd,
      })),
    };
  }

  return {
    live: false,
    rows: saved.map((c, i) => ({
      slug: c.slug,
      coingeckoId: c.coingeckoId,
      name: c.name,
      ticker: c.ticker,
      category: categoryOf(c.coingeckoId),
      reviewed: !!projectByCoingeckoId(c.coingeckoId),
      rank: i + 1,
      image: null,
      priceUsd: null,
      change24hPct: null,
      marketCapUsd: null,
    })),
  };
}
