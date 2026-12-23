import { cacheLife } from "@/lib/cache";

/**
 * Blockchair's free stats API (no key, limited daily requests): network-wide counts read from the chain itself.
 * https://blockchair.com/api/docs — used here only for the number of transactions in the last 24 hours.
 */

/** CoinGecko id → Blockchair chain, for the chains Blockchair's stats endpoint reports transactions for. */
const CHAINS: Record<string, string> = {
  bitcoin: "bitcoin",
  ethereum: "ethereum",
  ripple: "ripple",
  stellar: "stellar",
  cardano: "cardano",
  litecoin: "litecoin",
  dogecoin: "dogecoin",
  "bitcoin-cash": "bitcoin-cash",
};

export type TxInfo = { transactions24h: number; pageUrl: string };

async function fetchTransactions(chain: string): Promise<TxInfo> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86400 });

  const res = await fetch(`https://api.blockchair.com/${chain}/stats`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Blockchair ${res.status} for ${chain}`);
  const body = (await res.json()) as { data?: { transactions_24h?: number } };
  const tx = body.data?.transactions_24h;
  if (typeof tx !== "number" || tx <= 0) throw new Error(`No transaction count for ${chain}`);
  return { transactions24h: tx, pageUrl: `https://blockchair.com/${chain}` };
}

/** Transactions in the last 24 hours, or null when Blockchair doesn't cover the chain or is unavailable. */
export async function getDailyTransactions(coingeckoId: string): Promise<TxInfo | null> {
  const chain = CHAINS[coingeckoId];
  if (!chain) return null;
  try {
    return await fetchTransactions(chain);
  } catch (err) {
    console.warn("[blockchair] transactions unavailable:", (err as Error).message);
    return null;
  }
}
