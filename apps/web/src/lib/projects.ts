/**
 * Hand-picked projects SimplyChain covers today.
 * `slug` is our URL (/projects/icp); `coingeckoId` is the market-data key.
 */
export type Project = {
  slug: string;
  coingeckoId: string;
  name: string;
  ticker: string;
  category: string;
};

export const PROJECTS: Project[] = [
  { slug: "icp", coingeckoId: "internet-computer", name: "Internet Computer", ticker: "ICP", category: "Layer 1" },
  { slug: "hbar", coingeckoId: "hedera-hashgraph", name: "Hedera", ticker: "HBAR", category: "Layer 1" },
  { slug: "eth", coingeckoId: "ethereum", name: "Ethereum", ticker: "ETH", category: "Layer 1" },
  { slug: "sol", coingeckoId: "solana", name: "Solana", ticker: "SOL", category: "Layer 1" },
  { slug: "link", coingeckoId: "chainlink", name: "Chainlink", ticker: "LINK", category: "Oracle" },
  { slug: "band", coingeckoId: "band-protocol", name: "Band Protocol", ticker: "BAND", category: "Oracle" },
];

export const QUICK_CHIPS = ["icp", "hbar", "eth", "link"];
export const FEATURED = ["icp", "hbar", "eth"];
export const POPULAR_COMPARISONS: [string, string][] = [
  ["icp", "hbar"],
  ["eth", "sol"],
  ["link", "band"],
];

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function projectByCoingeckoId(id: string): Project | undefined {
  return PROJECTS.find((p) => p.coingeckoId === id);
}

/** Our slug for a CoinGecko id: the curated slug if we have one, otherwise the id itself. */
export function slugForCoingeckoId(id: string): string {
  return projectByCoingeckoId(id)?.slug ?? id;
}

/** Resolve a URL slug to a CoinGecko id (curated slug, or a raw CoinGecko id from search). */
export function coingeckoIdForSlug(slug: string): string {
  return projectBySlug(slug)?.coingeckoId ?? slug;
}
