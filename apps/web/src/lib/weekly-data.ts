import saved from "../../data/weekly.json";
import { getPool } from "@/lib/db";
import type { UpcomingEvents } from "@/lib/events/types";
import type { Highlights } from "@/lib/news/judge";

/**
 * The output of the weekly data job (scripts/weekly-data.ts, run by GitHub Actions every Monday).
 * It covers every covered coin, which takes minutes to collect: too long for a page request.
 * Stored in PostgreSQL when DATABASE_URL is set, and always in data/weekly.json as a fallback.
 */
export type WeeklyData = {
  generatedAt: string;
  coins: { coingeckoId: string; slug: string; name: string; ticker: string; github: string | null; blogFeed: string | null }[];
  highlights: Highlights;
  events: UpcomingEvents;
};

const MAX_AGE = 10 * 86_400_000; // a missed weekly run is fine; after that, fall back to live collection

/** The newest saved data (database first, then the file), or null if there is none or it is too old to trust. */
export async function savedWeeklyData(now: number): Promise<WeeklyData | null> {
  let data: Partial<WeeklyData> | null = null;
  try {
    data = await latestRunFromDb();
  } catch (err) {
    // The database being down must not take the site down: the file is at most a week behind.
    console.warn("[weekly-data] database unavailable, using the file:", (err as Error).message);
  }
  data ??= saved as Partial<WeeklyData>;
  if (!data.generatedAt || !data.highlights || !data.events) return null;
  if (now - Date.parse(data.generatedAt) > MAX_AGE) return null;
  return data as WeeklyData;
}

async function latestRunFromDb(): Promise<WeeklyData | null> {
  const pool = getPool();
  if (!pool) return null;
  const run = await pool.query<{ id: string; generated_at: Date; highlights: Highlights; events: UpcomingEvents }>(
    "SELECT id, generated_at, highlights, events FROM weekly_runs ORDER BY generated_at DESC LIMIT 1",
  );
  if (run.rowCount === 0) return null;
  const { id, generated_at, highlights, events } = run.rows[0];
  const coins = await pool.query<WeeklyData["coins"][number]>(
    `SELECT c.coingecko_id AS "coingeckoId", c.slug, c.name, c.ticker, c.github, c.blog_feed AS "blogFeed"
       FROM weekly_run_coins rc JOIN coins c USING (coingecko_id)
      WHERE rc.run_id = $1
      ORDER BY c.name`,
    [id],
  );
  return { generatedAt: generated_at.toISOString(), coins: coins.rows, highlights, events };
}

/**
 * Saves one run of the weekly job in a single transaction: the run itself, the coins (upserted)
 * and which coins it covered. Either all of it is saved or none of it is.
 */
export async function saveWeeklyRun(data: WeeklyData, durationMs: number): Promise<number> {
  const pool = getPool();
  if (!pool) throw new Error("DATABASE_URL is not set");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const run = await client.query<{ id: string }>(
      `INSERT INTO weekly_runs (generated_at, duration_ms, coin_count, highlights, events)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [data.generatedAt, durationMs, data.coins.length, JSON.stringify(data.highlights), JSON.stringify(data.events)],
    );
    const runId = run.rows[0].id;
    // One statement per table for all coins, rather than one round trip per coin.
    await client.query(
      `INSERT INTO coins (coingecko_id, slug, name, ticker, github, blog_feed)
       SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[])
       ON CONFLICT (coingecko_id) DO UPDATE
         SET slug = EXCLUDED.slug, name = EXCLUDED.name, ticker = EXCLUDED.ticker,
             github = EXCLUDED.github, blog_feed = EXCLUDED.blog_feed, last_seen_at = now()`,
      [
        data.coins.map((c) => c.coingeckoId),
        data.coins.map((c) => c.slug),
        data.coins.map((c) => c.name),
        data.coins.map((c) => c.ticker),
        data.coins.map((c) => c.github),
        data.coins.map((c) => c.blogFeed),
      ],
    );
    await client.query(
      "INSERT INTO weekly_run_coins (run_id, coingecko_id) SELECT $1, unnest($2::text[])",
      [runId, data.coins.map((c) => c.coingeckoId)],
    );
    await client.query("COMMIT");
    return Number(runId);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
