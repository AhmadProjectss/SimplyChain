import { cacheLife } from "@/lib/cache";
import type { Project } from "@/lib/projects";
import { savedWeeklyData } from "@/lib/weekly-data";
import { collectCandidates, newsProjects, type Candidate } from "./collect";
import { HIGHLIGHT_COUNT, judge, type Highlights } from "./judge";
import { LATEST_DAYS, pickLatest, type LatestUpdates } from "./latest";

export type { Highlight, Highlights, HighlightStatus } from "./judge";
export type { LatestItem, LatestStatus, LatestUpdates } from "./latest";

const PER_PROJECT = 4; // newest items per project sent to the judge, so one busy project can't crowd out the rest
const DAY = 86_400_000;

export type News = { highlights: Highlights; latest: LatestUpdates };

/**
 * This week's highlights.
 * - Normally from the weekly data job (scripts/weekly-data.ts), which covers all covered coins.
 * - If its file is missing or older than 10 days: collected live for the reviewed projects. The cache is then the
 *   scheduler: AI picks are kept 7 days, keyword picks 6 hours (so a working AI takes over soon).
 */
export async function getWeeklyHighlights(): Promise<Highlights | null> {
  try {
    return await loadHighlights();
  } catch (err) {
    console.warn("[news] highlights unavailable:", (err as Error).message);
    return null;
  }
}

/** The latest updates from official sources, from the weekly file or, like the highlights, collected live. */
export async function getLatestUpdates(): Promise<LatestUpdates | null> {
  try {
    return await loadLatest();
  } catch (err) {
    console.warn("[news] latest updates unavailable:", (err as Error).message);
    return null;
  }
}

async function loadHighlights(): Promise<Highlights> {
  "use cache";
  const saved = await savedWeeklyData(Date.now());
  if (saved) {
    cacheLife({ stale: 3600, revalidate: 3600, expire: 86_400 });
    return saved.highlights;
  }
  return (await liveNews()).highlights;
}

async function loadLatest(): Promise<LatestUpdates> {
  "use cache";
  const saved = await savedWeeklyData(Date.now());
  // Files written before the job saved "latest" don't have it: collect live until the next run.
  if (saved?.latest) {
    cacheLife({ stale: 3600, revalidate: 3600, expire: 86_400 });
    return saved.latest;
  }
  return (await liveNews()).latest;
}

/** Live collection for the reviewed projects, shared by the highlights and the latest updates. */
async function liveNews(): Promise<News> {
  "use cache";
  const news = await buildNews(await newsProjects());
  if (news.highlights.method === "ai" && news.highlights.items.length > 0) {
    cacheLife({ stale: 3600, revalidate: 7 * DAY / 1000, expire: 14 * DAY / 1000 });
  } else {
    cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86_400 });
  }
  return news;
}

/** Collects the last two weeks from the projects' official sources, then picks the highlights and the latest. */
export async function buildNews(projects: Project[], now = Date.now()): Promise<News> {
  const all = await collectCandidates(projects, LATEST_DAYS, now);
  const latest = pickLatest(all, now);

  // Highlights are this week's first. When this week has fewer than HIGHLIGHT_COUNT worth showing, the
  // slider is filled from the week before (each card shows its date), from projects not already picked.
  const isThisWeek = (c: Candidate) => Date.parse(c.publishedAt) >= now - 7 * DAY;
  const candidates = newestPerProject(all.filter(isThisWeek), PER_PROJECT);
  const highlights = await judge(candidates);
  if (highlights.items.length < HIGHLIGHT_COUNT) {
    const picked = new Set(highlights.items.map((h) => h.slug));
    const older = newestPerProject(all.filter((c) => !isThisWeek(c) && !picked.has(c.slug)), PER_PROJECT);
    if (older.length > 0) {
      const more = await judge(older);
      highlights.items.push(...more.items.slice(0, HIGHLIGHT_COUNT - highlights.items.length));
    }
  }
  console.info(
    `[news] ${candidates.length} this week's candidates from ${new Set(candidates.map((c) => c.slug)).size} of ${projects.length} projects → ${highlights.items.length} picked (${highlights.method}), ${latest.items.length} latest`,
  );
  return { highlights, latest };
}

function newestPerProject(candidates: Candidate[], max: number): Candidate[] {
  const counts = new Map<string, number>();
  return candidates.filter((c) => {
    const n = counts.get(c.slug) ?? 0;
    counts.set(c.slug, n + 1);
    return n < max; // candidates are newest first
  });
}
