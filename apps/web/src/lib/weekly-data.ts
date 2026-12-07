import saved from "../../data/weekly.json";
import type { UpcomingEvents } from "@/lib/events/types";
import type { Highlights } from "@/lib/news/judge";

/**
 * The file written by the weekly data job (scripts/weekly-data.ts, run by GitHub Actions every Monday).
 * It covers every covered coin, which takes minutes to collect: too long for a page request.
 */
export type WeeklyData = {
  generatedAt: string;
  coins: { coingeckoId: string; slug: string; name: string; ticker: string; github: string | null; blogFeed: string | null }[];
  highlights: Highlights;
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
