import type { Candidate } from "./collect";

/**
 * "Latest" on the homepage: the newest updates from the projects' own sources, newest first.
 * Unlike the weekly highlights, nothing is ranked or rewritten and bad news is kept: it is a plain, sourced feed.
 * - One item per project, so one busy project can't fill the list.
 * - A blog post is preferred over a code release (release names like "v1.16.3" mean little to a beginner).
 * - Newsletters, recaps and similar posts are skipped: they aren't developments.
 */
export type LatestStatus = "released" | "live" | "announced";

export type LatestItem = {
  slug: string;
  coingeckoId: string;
  ticker: string;
  projectName: string;
  title: string;
  status: LatestStatus;
  sourceKind: Candidate["kind"];
  sourceUrl: string;
  publishedAt: string;
};

export type LatestUpdates = {
  items: LatestItem[];
  generatedAt: string;
};

export const LATEST_DAYS = 14;
const MAX_ITEMS = 12; // the homepage shows fewer; extra items cover the ones it skips (already in the highlights)

const DULL = /recap|newsletter|community call|hiring|\bjobs?\b|weekly|monthly|digest|roundup|webinar|\bama\b|podcast|episode/i;
const LIVE = /is live|now live|goes live|went live|launched|released|activated/i;

export function pickLatest(candidates: Candidate[], now = Date.now()): LatestUpdates {
  const since = now - LATEST_DAYS * 86_400_000;
  const fresh = candidates.filter((c) => Date.parse(c.publishedAt) >= since && !(c.kind === "blog" && DULL.test(c.title)));

  const bySlug = new Map<string, Candidate>();
  for (const c of fresh) {
    const kept = bySlug.get(c.slug);
    // Candidates are newest first: keep the first one, unless a blog post can replace a release.
    if (!kept || (kept.kind === "release" && c.kind === "blog")) bySlug.set(c.slug, c);
  }

  const items = [...bySlug.values()]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, MAX_ITEMS)
    .map(toItem);
  return { items, generatedAt: new Date(now).toISOString() };
}

function toItem(c: Candidate): LatestItem {
  const isRelease = c.kind === "release";
  return {
    slug: c.slug,
    coingeckoId: c.coingeckoId,
    ticker: c.ticker,
    projectName: c.projectName,
    // Release titles are "<Project> software release <name>"; the project is shown next to it already.
    title: isRelease ? `Software release ${c.title.slice(`${c.projectName} software release `.length)}` : c.title,
    status: isRelease ? "released" : LIVE.test(c.title) ? "live" : "announced",
    sourceKind: c.kind,
    sourceUrl: c.url,
    publishedAt: c.publishedAt,
  };
}
