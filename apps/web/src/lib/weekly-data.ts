import saved from "../../data/weekly.json";
import type { UpcomingEvents } from "@/lib/events/types";
import type { Highlights } from "@/lib/news/judge";
import type { LatestUpdates } from "@/lib/news/latest";

/**
 * The file written by the weekly data job (scripts/weekly-data.ts, run by GitHub Actions every Monday).
 * It covers every covered coin, which takes minutes to collect: too long for a page request.
 */
export type WeeklyData = {
  generatedAt: string;
  coins: {
    coingeckoId: string;
    slug: string;
    name: string;
    ticker: string;
    category?: string; // peer group; missing in files written before it was saved
    github: string | null;
    blogFeed: string | null;
  }[]; // the covered coins, in market-cap order
  highlights: Highlights;
  latest?: LatestUpdates; // missing in files written before it was saved
  events: UpcomingEvents;
};

const MAX_AGE = 10 * 86_400_000; // a missed weekly run is fine; after that, fall back to live collection

/** The saved data, or null if there is none or it is too old to trust. */
export function savedWeeklyData(now: number): WeeklyData | null {
  const data = saved as Partial<WeeklyData>;
  if (!data.generatedAt || !data.highlights || !data.events) return null;
  if (now - Date.parse(data.generatedAt) > MAX_AGE) return null;
  return data as WeeklyData;
}

/** The coin list of the saved file even when it is too old for its news: still a useful fallback list. */
export function savedCoins(): WeeklyData["coins"] {
  return (saved as Partial<WeeklyData>).coins ?? [];
}
