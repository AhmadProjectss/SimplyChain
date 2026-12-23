/**
 * Weekly data job: collects this week's highlights, the latest updates and the upcoming events for every covered coin
 * (the 70 largest, stablecoins excluded) and saves them to data/weekly.json, which the site reads.
 *
 * It takes several minutes (free API rate limits), far longer than a page request may run, so it runs
 * on a schedule instead: GitHub Actions, every Monday (.github/workflows/weekly-data.yml).
 * Run it yourself from apps/web with:  npm run weekly-data
 * Keys are read from the environment, or from .env.local when run locally.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { getCoverage, getProject } from "@/lib/coins";
import { buildEvents } from "@/lib/events";
import { buildNews } from "@/lib/news";
import { allSavedPartnerships, buildPartnerships, savePartnerships } from "@/lib/partnerships";
import type { Project } from "@/lib/projects";
import { mapLimit } from "@/lib/util/pool";
import { closePool, getPool } from "@/lib/db";
import { saveWeeklyRun, type WeeklyData } from "@/lib/weekly-data";

process.env.SIMPLYCHAIN_JOB = "1"; // no Next cache here (see lib/cache.ts)
try {
  process.loadEnvFile(".env.local");
} catch {
  // no local file (as on GitHub Actions): keys come from the environment
}

const OUT = join(process.cwd(), "data", "weekly.json");

async function main() {
  const started = Date.now();
  console.log(
    `[job] keys: CoinGecko ${process.env.COINGECKO_DEMO_API_KEY ? "yes" : "no"}, GitHub ${process.env.GITHUB_TOKEN ? "yes" : "no"}, Claude ${process.env.ANTHROPIC_API_KEY ? "yes" : "no"}`,
  );

  const coverage = await getCoverage();
  if (!coverage) throw new Error("the list of covered coins is unavailable (CoinGecko)");
  console.log(`[job] ${coverage.length} covered coins`);

  let done = 0;
  const projects = (
    await mapLimit(coverage, 4, async (c) => {
      const p = await getProject(c.id);
      done++;
      if (done % 10 === 0) console.log(`[job] profiles ${done}/${coverage.length}`);
      if (!p) console.warn(`[job] no profile for ${c.id}`);
      return p;
    })
  ).filter((p): p is Project => !!p);
  // Don't replace last week's good file with a half-empty one.
  if (projects.length < coverage.length * 0.8) {
    throw new Error(`only ${projects.length} of ${coverage.length} profiles loaded; keeping the previous file`);
  }
  const withBlog = projects.filter((p) => p.blogFeed).length;
  const withRepo = projects.filter((p) => p.github).length;
  console.log(`[job] ${projects.length} profiles: ${withBlog} with a blog feed, ${withRepo} with a code repository`);

  const { highlights, latest } = await buildNews(projects);
  const events = await buildEvents(projects);
  const previous = await allSavedPartnerships().catch((err) => {
    console.warn("[partnerships] saved list unavailable:", (err as Error).message);
    return [];
  });
  const partnerships = await buildPartnerships(projects, previous);

  const data: WeeklyData = {
    generatedAt: new Date().toISOString(),
    coins: projects.map((p) => ({
      coingeckoId: p.coingeckoId,
      slug: p.slug,
      name: p.name,
      ticker: p.ticker,
      category: p.category,
      github: p.github ?? null,
      blogFeed: p.blogFeed ?? null,
    })),
    highlights,
    latest,
    events,
    partnerships: partnerships.items,
  };
  writeFileSync(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(
    `[job] saved ${highlights.items.length} highlights, ${latest.items.length} latest updates, ${events.items.length} events and ${partnerships.items.length} partnerships (${partnerships.found} found this run) to ${OUT}`,
  );

  if (getPool()) {
    // The file is already saved and is what the site falls back to, so a database problem must not stop
    // the workflow from committing it. It shows as a warning on the run instead.
    try {
      const runId = await saveWeeklyRun({ ...data, latest }, Date.now() - started);
      console.log(`[job] saved run ${runId} to PostgreSQL`);
      await savePartnerships(partnerships.items);
      console.log(`[job] saved ${partnerships.items.length} partnerships to PostgreSQL`);
    } catch (err) {
      console.log(`::warning title=PostgreSQL save failed::${(err as Error).message}`);
    }
  } else {
    console.log("[job] DATABASE_URL not set: skipped PostgreSQL");
  }
  console.log(`[job] done in ${Math.round((Date.now() - started) / 1000)}s`);
}

main()
  .catch((err) => {
    console.error("[job] failed:", err);
    process.exitCode = 1;
  })
  .finally(closePool);
