import { projectByCoingeckoId, type Project } from "@/lib/projects";
import { getAutoProfile } from "./profile";

export { getCoverage, isCovered, COVERAGE_SIZE, type CoveredCoin } from "./coverage";

/**
 * The full profile of a covered coin: the automatic lookup, with anything we reviewed by hand on top.
 * `null` only when we know nothing at all (no review and CoinGecko unavailable).
 */
export async function getProject(coingeckoId: string): Promise<Project | null> {
  const reviewed = projectByCoingeckoId(coingeckoId);
  const auto = await getAutoProfile(coingeckoId);
  if (!reviewed && !auto) return null;

  return {
    slug: reviewed?.slug ?? coingeckoId,
    coingeckoId,
    name: reviewed?.name ?? auto!.name,
    ticker: reviewed?.ticker ?? auto!.ticker,
    category: reviewed?.category ?? auto!.category,
    summary: reviewed?.summary ?? auto?.summary ?? "",
    summarySource: reviewed ? "simplychain" : "coingecko",
    tokenUse: reviewed?.tokenUse,
    utility: reviewed?.utility,
    github: reviewed?.github ?? auto?.github ?? undefined,
    defillamaChain: reviewed?.defillamaChain ?? auto?.defillamaChain ?? undefined,
    defillamaFees: reviewed?.defillamaFees ?? auto?.defillamaFees ?? undefined,
    blogFeed: reviewed?.blogFeed ?? auto?.blogFeed ?? undefined,
  };
}
