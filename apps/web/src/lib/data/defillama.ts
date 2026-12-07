import { cacheLife } from "@/lib/cache";

/**
 * DeFiLlama open API: free, no key. https://api.llama.fi
 * Failures throw inside cached functions (never cached); wrappers return null.
 */
const BASE = "https://api.llama.fi";

async function llamaFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`DeFiLlama ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export type FeesInfo = {
  /** Annualised from the last 90 days. */
  feesAnnualUsd: number;
  revenueAnnualUsd: number | null;
  /** % change of fees: last 90 days vs the 90 days before. */
  feesTrendPct: number | null;
  feesNote: string | null;
  revenueNote: string | null;
  pageUrl: string;
};

type LlamaSummary = {
  totalDataChart?: [number, number][];
  methodology?: Record<string, string>;
};

function sumWindow(chart: [number, number][], fromEnd: number, days: number) {
  const slice = chart.slice(Math.max(0, chart.length - fromEnd - days), chart.length - fromEnd);
  return { sum: slice.reduce((a, [, v]) => a + (v || 0), 0), days: slice.length };
}

async function fetchFees(slug: string): Promise<FeesInfo> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86400 });

  const fees = await llamaFetch<LlamaSummary>(`/summary/fees/${encodeURIComponent(slug)}?dataType=dailyFees`);
  const chart = fees.totalDataChart ?? [];
  const last = sumWindow(chart, 0, 90);
  const prev = sumWindow(chart, 90, 90);
  if (last.days < 30) throw new Error(`Not enough fee history for ${slug}`);

  let revenueAnnualUsd: number | null = null;
  try {
    const rev = await llamaFetch<LlamaSummary>(`/summary/fees/${encodeURIComponent(slug)}?dataType=dailyRevenue`);
    const r = sumWindow(rev.totalDataChart ?? [], 0, 90);
    if (r.days >= 30) revenueAnnualUsd = (r.sum / r.days) * 365;
  } catch {
    // Revenue is optional.
  }

  return {
    feesAnnualUsd: (last.sum / last.days) * 365,
    revenueAnnualUsd,
    feesTrendPct: prev.days >= 60 && prev.sum > 0 ? ((last.sum / last.days) / (prev.sum / prev.days) - 1) * 100 : null,
    feesNote: fees.methodology?.Fees ?? null,
    revenueNote: fees.methodology?.Revenue ?? null,
    pageUrl: `https://defillama.com/protocol/${encodeURIComponent(slug)}`,
  };
}

export async function getFees(slug: string | undefined): Promise<FeesInfo | null> {
  if (!slug) return null;
  try {
    return await fetchFees(slug);
  } catch (err) {
    console.warn("[defillama] fees unavailable:", (err as Error).message);
    return null;
  }
}

export type TvlInfo = { tvlUsd: number; change6mPct: number | null; pageUrl: string };

async function fetchTvl(chain: string): Promise<TvlInfo> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86400 });

  const hist = await llamaFetch<{ date: number; tvl: number }[]>(`/v2/historicalChainTvl/${encodeURIComponent(chain)}`);
  if (hist.length === 0) throw new Error(`No TVL for ${chain}`);
  const now = hist[hist.length - 1].tvl;
  const then = hist.length > 182 ? hist[hist.length - 1 - 182].tvl : null;
  return {
    tvlUsd: now,
    change6mPct: then && then > 0 ? (now / then - 1) * 100 : null,
    pageUrl: `https://defillama.com/chain/${encodeURIComponent(chain)}`,
  };
}

export async function getTvl(chain: string | undefined): Promise<TvlInfo | null> {
  if (!chain) return null;
  try {
    return await fetchTvl(chain);
  } catch (err) {
    console.warn("[defillama] TVL unavailable:", (err as Error).message);
    return null;
  }
}
