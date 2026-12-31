import { cacheLife } from "@/lib/cache";
import { readSaved, writeSaved } from "@/lib/saved";
import type { MarketSnapshot, SearchResult } from "./types";

/**
 * CoinGecko free access.
 * - Without a key: the keyless public API (low, shared rate limit).
 * - With COINGECKO_DEMO_API_KEY set: the free Demo plan (10,000 calls/month).
 * Both require attribution, shown in the site footer.
 *
 * Responses are saved in the database (see lib/saved.ts) so a page view rarely has to wait for CoinGecko.
 * Failed requests THROW inside the cached functions, so a failure is never cached;
 * the exported wrappers turn it into `null` ("unavailable") for the UI.
 */
const BASE = "https://api.coingecko.com/api/v3";

// Free plans allow only a few calls a second, and per-coin profile lookups can come in bursts
// (up to 70 at once). All calls from this server queue up and leave at most one per interval.
// (A timestamp, not a shared promise: Next.js cached functions may not await promises created outside them.)
// The free Demo key allows 30 calls a minute; the keyless API far fewer (and shared), so we go slower.
const minInterval = () => (process.env.COINGECKO_DEMO_API_KEY ? 2100 : 6000);
let nextFreeAt = 0;
let blockedUntil = 0;
function nextSlot(): Promise<void> {
  const now = Date.now();
  const at = Math.max(now, nextFreeAt);
  nextFreeAt = at + minInterval();
  return new Promise((r) => setTimeout(r, at - now));
}

/** With `quick`, one short attempt and no waiting: for callers that have a saved copy to fall back on. */
export async function cgFetch<T>(path: string, { quick = false } = {}): Promise<T> {
  const headers: HeadersInit = { accept: "application/json" };
  const key = process.env.COINGECKO_DEMO_API_KEY;
  if (key) headers["x-cg-demo-api-key"] = key;

  // Still rate-limited from a recent call: fail fast instead of adding to the pile-up.
  if (Date.now() < blockedUntil) throw new Error(`CoinGecko rate limit, cooling down (${path})`);

  // Rate-limited (429): back off and retry twice (4s, 8s), then cool down for a minute.
  for (let attempt = 0; ; attempt++) {
    if (!quick) await nextSlot();
    let res: Response;
    try {
      res = await fetch(`${BASE}${path}`, { headers, signal: AbortSignal.timeout(quick ? 4_000 : 15_000) });
    } catch (err) {
      // Network blip or timeout: try once more, then give up (not cached).
      if (!quick && attempt < 1) continue;
      throw err;
    }
    if (res.status === 429 && !quick && attempt < 2) {
      await new Promise((r) => setTimeout(r, 4000 * 2 ** attempt));
      continue;
    }
    if (res.status === 429) blockedUntil = Date.now() + 60_000;
    if (!res.ok) throw new Error(`CoinGecko ${res.status} for ${path}`);
    const data = (await res.json()) as T & { status?: { error_code?: number } };
    // CoinGecko sometimes answers 200 with an error body instead of data.
    if (data && typeof data === "object" && !Array.isArray(data) && data.status?.error_code)
      throw new Error(`CoinGecko error ${data.status.error_code} for ${path}`);
    return data;
  }
}

type CgMarket = {
  id: string;
  name: string;
  symbol: string;
  image?: string;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  price_change_percentage_24h: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  last_updated: string | null;
};

function toSnapshot(m: CgMarket): MarketSnapshot {
  return {
    id: m.id,
    name: m.name,
    symbol: m.symbol.toUpperCase(),
    image: m.image ?? null,
    priceUsd: m.current_price,
    marketCapUsd: m.market_cap,
    marketCapRank: m.market_cap_rank,
    change24hPct: m.price_change_percentage_24h,
    circulatingSupply: m.circulating_supply,
    totalSupply: m.total_supply,
    maxSupply: m.max_supply,
    updatedAt: m.last_updated,
  };
}

const PRICES_FRESH = 5 * 60_000;
const PRICES_USABLE = 6 * 3_600_000; // older than this, "unavailable" is more honest than the last known price

/**
 * The largest coins by market cap, with prices: ONE call, saved in the database and repeated only when the
 * saved copy is over 5 minutes old. If CoinGecko doesn't answer, the last saved prices are used.
 * It serves the coverage list and almost every market-data request on the site.
 * 150 leaves room for the stablecoins and other excluded coins above rank 70.
 */
export async function fetchTopMarkets(): Promise<MarketSnapshot[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  const saved = await readSaved<MarketSnapshot[]>("markets");
  const age = saved ? Date.now() - saved.savedAt : Infinity;
  if (saved && age < PRICES_FRESH) return saved.data;

  const usable = age < PRICES_USABLE;
  let markets: MarketSnapshot[];
  try {
    const path = "/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=150&page=1";
    markets = (await cgFetch<CgMarket[]>(path, { quick: usable })).map(toSnapshot);
  } catch (err) {
    if (!saved || !usable) throw err;
    console.warn("[coingecko] using the last saved prices:", (err as Error).message);
    return saved.data;
  }
  await writeSaved("markets", markets).catch((err: Error) => console.warn("[saved] prices not saved:", err.message));
  return markets;
}

/** Ids of coins in a CoinGecko category (e.g. "stablecoins"), refreshed by the daily job. */
export async function fetchCategoryIds(category: string): Promise<string[]> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86_400, expire: 7 * 86_400 });
  const saved = await readSaved<string[]>(`category:${category}`);
  if (saved) return saved.data;
  const data = await cgFetch<CgMarket[]>(
    `/coins/markets?vs_currency=usd&category=${encodeURIComponent(category)}&order=market_cap_desc&per_page=250&page=1`,
  );
  return data.map((m) => m.id);
}

/** Coins outside the top list (e.g. opened from search): one cached call per id list. */
async function fetchMarketsByIds(ids: string[]): Promise<MarketSnapshot[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  const data = await cgFetch<CgMarket[]>(`/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids.join(","))}`);
  return data.map(toSnapshot);
}

/** Market data for the given CoinGecko ids, or `null` when the provider is unavailable. */
export async function getMarkets(ids: string[]): Promise<MarketSnapshot[] | null> {
  const unique = [...new Set(ids)].sort();
  if (unique.length === 0) return [];
  try {
    const top = await fetchTopMarkets();
    const found = top.filter((m) => unique.includes(m.id));
    const missing = unique.filter((id) => !found.some((m) => m.id === id));
    return missing.length ? [...found, ...(await fetchMarketsByIds(missing))] : found;
  } catch (err) {
    console.warn("[coingecko] market data unavailable:", (err as Error).message);
    return null;
  }
}

/** Supply facts for the Tokenomics score. */
export type SupplyInfo = {
  circulating: number | null;
  total: number | null;
  max: number | null;
  priceUsd: number | null;
  /** Circulating supply growth over the last ~365 days, in %. Includes new issuance AND unlocks. */
  growth1yPct: number | null;
  newSupply1y: number | null;
};

type CgChart = { prices: [number, number][]; market_caps: [number, number][] };
export type Growth = { growth1yPct: number; newSupply1y: number };

/** Yearly circulating-supply change, from a year of daily market cap ÷ price. Cached a day. */
async function fetchSupplyGrowth(id: string): Promise<Growth | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 3 * 86400 });

  const chart = await cgFetch<CgChart>(
    `/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=365&interval=daily`,
  );
  const supplyAt = (i: number) => chart.market_caps[i][1] / chart.prices[i][1];
  const first = chart.prices.findIndex((p, i) => p[1] > 0 && (chart.market_caps[i]?.[1] ?? 0) > 0);
  const last = chart.prices.length - 1;
  if (first < 0 || last < first + 300) return null; // less than ~a year of history
  const then = supplyAt(first);
  const now = supplyAt(last);
  return { growth1yPct: (now / then - 1) * 100, newSupply1y: now - then };
}

/** Yearly supply change, or `null` when it's unknown or the provider is unavailable. */
export async function getSupplyGrowth(id: string): Promise<Growth | null> {
  try {
    return await fetchSupplyGrowth(id);
  } catch (err) {
    console.warn("[coingecko] supply history unavailable:", (err as Error).message);
    return null;
  }
}

/** Today's supply (it comes with the prices) together with its yearly change. */
export async function getSupply(id: string, growth: Growth | null): Promise<SupplyInfo | null> {
  const m = (await getMarkets([id]))?.[0];
  if (!m && !growth) return null;
  return {
    circulating: m?.circulatingSupply ?? null,
    total: m?.totalSupply ?? null,
    max: m?.maxSupply ?? null,
    priceUsd: m?.priceUsd ?? null,
    growth1yPct: growth?.growth1yPct ?? null,
    newSupply1y: growth?.newSupply1y ?? null,
  };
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
