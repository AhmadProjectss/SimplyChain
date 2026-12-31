import { cacheLife } from "@/lib/cache";

/**
 * GitHub REST API: free. Without a token: 60 requests/hour; set GITHUB_TOKEN
 * (a free personal token with no scopes) for 5,000/hour.
 * Statistics endpoints answer 202 while GitHub computes them; we retry briefly,
 * then give up without caching so the next visit tries again.
 */
const BASE = "https://api.github.com";

function headers(): HeadersInit {
  const h: Record<string, string> = { accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) h.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function ghFetch(path: string): Promise<Response> {
  // The daily job has time to wait for GitHub's answer; a page view doesn't.
  const attempts = process.env.SIMPLYCHAIN_JOB ? 10 : 3;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const res = await fetch(`${BASE}${path}`, { headers: headers(), signal: AbortSignal.timeout(15_000) });
    if (res.status === 202) {
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }
    if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
    return res;
  }
  throw new Error(`GitHub still computing ${path}`);
}

export type RepoActivity = {
  repo: string;
  /** Average number of people committing per week, last 13 weeks. Null while GitHub hasn't computed it. */
  weeklyActiveDevs: number | null;
  /** Commits per month, average of the last 13 weeks. */
  commitsPerMonth: number;
  releases12m: number;
  /** All-time contributors (core team included). */
  contributors: number;
  repoUrl: string;
};

type Participation = { all: number[] };
type ContributorStats = { weeks: { w: number; c: number }[] }[];
type Release = { published_at: string | null; draft: boolean; prerelease: boolean };

async function fetchActivity(repo: string): Promise<RepoActivity> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 12 * 3600, expire: 3 * 86400 });

  const [participation, stats, releases, contributorsHead] = await Promise.all([
    ghFetch(`/repos/${repo}/stats/participation`).then((r) => r.json() as Promise<Participation>),
    ghFetch(`/repos/${repo}/stats/contributors`).then((r) => r.json() as Promise<ContributorStats>),
    ghFetch(`/repos/${repo}/releases?per_page=100`).then((r) => r.json() as Promise<Release[]>),
    ghFetch(`/repos/${repo}/contributors?per_page=1&anon=false`),
  ]);

  const commits13w = participation.all.slice(-13).reduce((a, b) => a + b, 0);

  let activeSum = 0;
  const weeks = stats[0]?.weeks.length ?? 0;
  for (let i = Math.max(0, weeks - 13); i < weeks; i++) {
    activeSum += stats.filter((c) => (c.weeks[i]?.c ?? 0) > 0).length;
  }

  const yearAgo = Date.now() - 365 * 86_400_000;
  const releases12m = releases.filter(
    (r) => !r.draft && !r.prerelease && r.published_at && Date.parse(r.published_at) > yearAgo,
  ).length;

  // The "last" page number with per_page=1 equals the contributor count.
  const link = contributorsHead.headers.get("link") ?? "";
  const lastPage = /[?&]page=(\d+)>; rel="last"/.exec(link)?.[1];
  const contributors = lastPage ? Number(lastPage) : ((await contributorsHead.json()) as unknown[]).length;

  return {
    repo,
    // GitHub sometimes returns an empty list for very large repos: that means "unknown", not zero.
    weeklyActiveDevs: weeks ? activeSum / Math.min(13, weeks) : null,
    commitsPerMonth: (commits13w / 13) * (52 / 12),
    releases12m,
    contributors,
    repoUrl: `https://github.com/${repo}`,
  };
}

export async function getRepoActivity(repo: string | undefined): Promise<RepoActivity | null> {
  if (!repo) return null;
  try {
    return await fetchActivity(repo);
  } catch (err) {
    console.warn("[github] activity unavailable:", (err as Error).message);
    return null;
  }
}
