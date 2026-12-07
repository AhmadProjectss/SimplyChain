import { cacheLife } from "next/cache";
import { collectCandidates, newsProjects } from "@/lib/news/collect";
import { withArticleText } from "./articles";
import { extractEvents } from "./extract";
import { milestoneEvents } from "./milestones";
import { WINDOW_DAYS, type UpcomingEvents } from "./types";

export type { EventCertainty, EventKind, UpcomingEvent, UpcomingEvents } from "./types";
export { WINDOW_DAYS } from "./types";

const DAY = 86_400_000;
const LOOKBACK_DAYS = 60; // announcements of future dates are often posted weeks ahead

/**
 * Dated events in the next 2 months, from the projects' own sources, refreshed automatically.
 * The cache is the scheduler, as for the weekly highlights:
 * - Claude read the sources: kept 2 days (one call each time).
 * - Keyword scan (no API key, or the AI call failed): kept 6 hours.
 */
export async function getUpcomingEvents(): Promise<UpcomingEvents | null> {
  try {
    return await loadEvents();
  } catch (err) {
    console.warn("[events] unavailable:", (err as Error).message);
    return null;
  }
}

async function loadEvents(): Promise<UpcomingEvents> {
  "use cache";
  const now = Date.now();
  const from = new Date(now - (now % DAY)); // start of today, UTC
  const to = new Date(from.getTime() + WINDOW_DAYS * DAY);

  const projects = await newsProjects();
  const [candidates, milestones] = await Promise.all([
    collectCandidates(projects, LOOKBACK_DAYS, now, { excerptChars: 20_000, fullText: true }).then(withArticleText),
    milestoneEvents(projects, from.getTime(), to.getTime() + DAY - 1),
  ]);
  const extracted = await extractEvents(candidates, from, to);

  const items = [...extracted.items, ...milestones].sort(
    (a, b) => a.date.localeCompare(b.date) || a.projectName.localeCompare(b.projectName),
  );
  console.info(
    `[events] ${candidates.length} posts and releases from ${projects.length} projects → ${extracted.items.length} events (${extracted.method}) + ${milestones.length} milestones`,
  );
  if (extracted.method === "ai") cacheLife({ stale: 3600, revalidate: 2 * 86_400, expire: 7 * 86_400 });
  else cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86_400 });

  return {
    items,
    method: extracted.method,
    generatedAt: new Date(now).toISOString(),
    projects: projects.map((p) => p.name),
  };
}
