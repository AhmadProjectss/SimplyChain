/**
 * Daily data job: collects the slow, slowly changing data behind every covered coin's page (profile, supply
 * history, fees, on-chain activity, GitHub activity) and saves it in PostgreSQL, so visitors never wait for it.
 * No AI and no paid service. Prices are not collected here: the site refreshes those itself.
 *
 * Runs on GitHub Actions every day (.github/workflows/daily-data.yml), or from apps/web with:
 *   npm run daily-data
 * It needs DATABASE_URL. A source that fails keeps its last good value for up to 14 days.
 */
import { EXCLUDED_CATEGORIES } from "@/lib/coins/coverage";
import { getCoverage, toProject } from "@/lib/coins";
import { collectAutoProfile, type AutoProfile } from "@/lib/coins/profile";
import { closePool, getPool } from "@/lib/db";
import { fetchCategoryIds } from "@/lib/market/coingecko";
import { readSavedItems, writeSaved } from "@/lib/saved";
import { collectInputs, type SavedInputs } from "@/lib/scoring/load";
import { mapLimit } from "@/lib/util/pool";

process.env.SIMPLYCHAIN_JOB = "1"; // no Next cache here, and always collect fresh data (see lib/saved.ts)
try {
  process.loadEnvFile(".env.local");
} catch {
  // no local file (as on GitHub Actions): keys come from the environment
}

const DAY = 86_400_000;
const PROFILE_MAX_AGE = 6.5 * DAY; // descriptions and links rarely change: looked up once a week
const KEEP_FAILED = 14 * DAY;

/** The new profile, with links that could not be found this time taken from the previous one. */
function mergeProfile(old: AutoProfile | undefined, fresh: AutoProfile): AutoProfile {
  return {
    ...fresh,
    summary: fresh.summary || old?.summary || "",
    homepage: fresh.homepage ?? old?.homepage ?? null,
    github: fresh.github ?? old?.github ?? null,
    blogFeed: fresh.blogFeed ?? old?.blogFeed ?? null,
    defillamaChain: fresh.defillamaChain ?? old?.defillamaChain ?? null,
    defillamaFees: fresh.defillamaFees ?? old?.defillamaFees ?? null,
  };
}

async function main() {
  const started = Date.now();
  if (!getPool()) throw new Error("DATABASE_URL is not set: there is nowhere to save the data");

  for (const c of EXCLUDED_CATEGORIES) await writeSaved(`category:${c}`, await fetchCategoryIds(c));
  const coverage = await getCoverage();
  if (!coverage) throw new Error("the list of covered coins is unavailable (CoinGecko)");
  const coins = coverage.slice(0, Number(process.env.DAILY_LIMIT) || undefined); // DAILY_LIMIT: a short test run

  const profiles = await readSavedItems<AutoProfile>(coins.map((c) => `profile:${c.id}`));
  const inputs = await readSavedItems<SavedInputs>(coins.map((c) => `inputs:${c.id}`));
  const count = { profiles: 0, fresh: 0, empty: 0, kept: 0, failed: 0 };

  await mapLimit(coins, 4, async (c) => {
    try {
      const saved = profiles.get(`profile:${c.id}`);
      let profile = saved?.data ?? null;
      if (!saved || Date.now() - saved.savedAt > PROFILE_MAX_AGE) {
        const fresh = await collectAutoProfile(c.id);
        if (fresh) {
          profile = mergeProfile(saved?.data, fresh);
          await writeSaved(`profile:${c.id}`, profile);
          count.profiles++;
        }
      }
      const project = toProject(c.id, profile);
      if (!project) throw new Error("no profile");

      const at = new Date().toISOString();
      const next: Record<string, unknown> = {};
      const old = (inputs.get(`inputs:${c.id}`)?.data ?? {}) as Record<string, { value: unknown; at: string }>;
      let fresh = 0;
      for (const [name, value] of Object.entries(await collectInputs(project))) {
        if (value != null) {
          next[name] = { value, at };
          fresh++;
        } else if (old[name] && Date.now() - Date.parse(old[name].at) < KEEP_FAILED) {
          next[name] = old[name];
          count.kept++;
          console.warn(`[daily] ${c.id}: kept ${name} from ${old[name].at}`);
        }
      }
      // Saved even when empty: no free source covers some coins, and their pages shouldn't search again each visit.
      await writeSaved(`inputs:${c.id}`, next);
      if (fresh > 0) count.fresh++;
      else {
        count.empty++;
        console.warn(`[daily] ${c.id}: no source has data for it, or none answered`);
      }
      if ((count.fresh + count.empty) % 10 === 0) console.log(`[daily] ${count.fresh + count.empty}/${coins.length}`);
    } catch (err) {
      count.failed++;
      console.warn(`[daily] ${c.id} failed:`, (err as Error).message);
    }
  });

  console.log(
    `[daily] ${count.fresh} of ${coins.length} coins with new data, ${count.empty} without any, ${count.profiles} profiles looked up, ${count.kept} older values kept, ${count.failed} failed, in ${Math.round((Date.now() - started) / 1000)}s`,
  );
  // What was collected is saved either way; failing the run makes GitHub send an email about it.
  if (count.fresh < coins.length * 0.8) throw new Error("too many coins failed");
}

main()
  .catch((err) => {
    console.error("[daily] failed:", (err as Error).message);
    process.exitCode = 1;
  })
  .finally(closePool);
