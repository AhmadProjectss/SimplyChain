import { cacheLife } from "next/cache";
import { PROJECTS } from "@/lib/projects";
import type { MarketSnapshot, SearchResult } from "./types";

/**
 * CoinGecko free access.
 * - Without a key: the keyless public API (low, shared rate limit).
 * - With COINGECKO_DEMO_API_KEY set: the free Demo plan (10,000 calls/month).
 * Both require attribution, shown in the site footer.
 *
 * Responses are cached server-side so visitors never hit CoinGecko directly.
 * Failed requests THROW inside the cached functions, so a failure is never cached;
 * the `safe*` wrappers turn it into `null` ("unavailable") for the UI.
 */
const BASE = "https://api.coingecko.com/api/v3";

async function cgFetch<T>(path: string): Promise<T> {
  const headers: HeadersInit = { accept: "application/json" };
  const key = process.env.COINGECKO_DEMO_API_KEY;
  if (key) headers["x-cg-demo-api-key"] = key;

  const res = await fetch(`${BASE}${path}`, { headers });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} for ${path}`);
  return (await res.json()) as T;
}

type CgMarket = {
  id: string;
  name: string;
  symbol: string;
  image?: string;
  current_price: number | null;
  market_cap: number | null;
  price_change_percentage_24h: number | null;
  circulating_supply: number | null;
  last_updated: string | null;
};

const CURATED_IDS = PROJECTS.map((p) => p.coingeckoId).sort();

/** Raw cached call: one request per unique id list, refreshed at most every 5 minutes. */
async function fetchMarkets(ids: string[]): Promise<MarketSnapshot[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  const data = await cgFetch<CgMarket[]>(
    `/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids.join(","))}`,
  );
  return data.map((m) => ({
    id: m.id,
    name: m.name,
    symbol: m.symbol.toUpperCase(),
    image: m.image ?? null,
    priceUsd: m.current_price,
    marketCapUsd: m.market_cap,
    change24hPct: m.price_change_percentage_24h,
    circulatingSupply: m.circulating_supply,
    updatedAt: m.last_updated,
  }));
}

/**
 * Market data for the given CoinGecko ids, or `null` when the provider is unavailable.
 * Requests that only involve curated projects share ONE cached call for all of them,
 * which keeps us well inside the free rate limits.
 */
export async function getMarkets(ids: string[]): Promise<MarketSnapshot[] | null> {
  const unique = [...new Set(ids)].sort();
  if (unique.length === 0) return [];
  const allCurated = unique.every((id) => CURATED_IDS.includes(id));
  try {
    const markets = await fetchMarkets(allCurated ? CURATED_IDS : unique);
    return markets.filter((m) => unique.includes(m.id));
  } catch (err) {
    console.warn("[coingecko] market data unavailable:", (err as Error).message);
    return null;
  }
}

type CgSearch = {
  coins: { id: string; name: string; symbol: string; thumb?: string; market_cap_rank: number | null }[];
};

async function fetchSearch(query: string): Promise<SearchResult[]> {
  "use cache";
  cacheLife("hours");

  const data = await cgFetch<CgSearch>(`/search?query=${encodeURIComponent(query)}`);
  return (data.coins ?? []).slice(0, 8).map((c) => ({
    id: c.id,
    name: c.name,
    symbol: c.symbol.toUpperCase(),
    thumb: c.thumb ?? null,
    marketCapRank: c.market_cap_rank,
  }));
}

/** Project search by name or ticker (cached per query for an hour), or `null` when unavailable. */
export async function searchCoins(query: string): Promise<SearchResult[] | null> {
  try {
    return await fetchSearch(query);
  } catch (err) {
    console.warn("[coingecko] search unavailable:", (err as Error).message);
    return null;
  }
}
