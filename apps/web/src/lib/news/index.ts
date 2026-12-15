import { cacheLife } from "@/lib/cache";
import type { Project } from "@/lib/projects";
import { savedWeeklyData } from "@/lib/weekly-data";
import { collectCandidates, newsProjects, type Candidate } from "./collect";
import { judge, type Highlights } from "./judge";

export type { Highlight, Highlights, HighlightStatus } from "./judge";

const PER_PROJECT = 4; // newest items per project sent to the judge, so one busy project can't crowd out the rest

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

async function loadHighlights(): Promise<Highlights> {
  "use cache";
  const saved = await savedWeeklyData(Date.now());
  if (saved) {
    cacheLife({ stale: 3600, revalidate: 3600, expire: 86_400 });
    return saved.highlights;
  }
  const result = await buildHighlights(await newsProjects());
  if (result.method === "ai" && result.items.length > 0) {
    cacheLife({ stale: 3600, revalidate: 7 * 86_400, expire: 14 * 86_400 });
  } else {
    cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86_400 });
  }
  return result;
}

/** Collects the week's candidates from the projects' official sources and picks the highlights. */
export async function buildHighlights(projects: Project[]): Promise<Highlights> {
  let candidates = await collectCandidates(projects, 7);
  // A quiet week: look back two weeks rather than show nothing.
  if (new Set(candidates.map((c) => c.slug)).size < 3) candidates = await collectCandidates(projects, 14);
  candidates = newestPerProject(candidates, PER_PROJECT);

  const result = await judge(candidates);
  console.info(
    `[news] ${candidates.length} candidates from ${new Set(candidates.map((c) => c.slug)).size} of ${projects.length} projects → ${result.items.length} picked (${result.method})`,
  );
  return result;
}

function newestPerProject(candidates: Candidate[], max: number): Candidate[] {
  const counts = new Map<string, number>();
  return candidates.filter((c) => {
    const n = counts.get(c.slug) ?? 0;
    counts.set(c.slug, n + 1);
    return n < max; // candidates are newest first
  });
}
