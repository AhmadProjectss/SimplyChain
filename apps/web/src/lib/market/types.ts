/** Provider-neutral market data. Swap the provider without touching the UI (see docs/04-research-pipeline.md). */
export type MarketSnapshot = {
  id: string; // provider id, e.g. "internet-computer"
  name: string;
  symbol: string; // upper-case ticker
  image: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  marketCapRank: number | null;
  change24hPct: number | null;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  updatedAt: string | null; // ISO time from the provider
};

export type SearchResult = {
  id: string;
  name: string;
  symbol: string;
  thumb: string | null;
  marketCapRank: number | null;
};
