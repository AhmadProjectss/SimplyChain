import { cacheLife } from "next/cache";
import { collectCandidates, newsProjects } from "./collect";
import { judge, type Highlights } from "./judge";

export type { Highlight, Highlights, HighlightStatus } from "./judge";

/**
 * This week's highlights, refreshed automatically.
 * The cache is the scheduler: the first visit after the refresh time collects the news and judges it again
 * (one Claude call), and every other visit is served from cache.
 * - Claude picked them: kept for 7 days.
 * - Keyword fallback (no API key, or the AI call failed): kept 6 hours, so a working AI takes over soon.
 */
export async function getWeeklyHighlights(): Promise<Highlights | null> {
  try {
    return await loadHighlights();
  } catch (err) {
    console.warn("[news] highlights unavailable:", (err as Error).message);
    return null;
  }
}

async function loadHighlights(): Promise<Highlights> {
  "use cache";
  const projects = await newsProjects();
  let candidates = await collectCandidates(projects, 7);
  // A quiet week: look back two weeks rather than show nothing.
  if (new Set(candidates.map((c) => c.slug)).size < 3) candidates = await collectCandidates(projects, 14);

  const result = await judge(candidates);
  console.info(
    `[news] ${candidates.length} candidates from ${new Set(candidates.map((c) => c.slug)).size} of ${projects.length} projects → ${result.items.length} picked (${result.method})`,
  );
  if (result.method === "ai" && result.items.length > 0) {
    cacheLife({ stale: 3600, revalidate: 7 * 86_400, expire: 14 * 86_400 });
  } else {
    cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86_400 });
  }
  return result;
}
