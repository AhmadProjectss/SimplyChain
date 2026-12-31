import { getPool } from "@/lib/db";

/**
 * Data from outside services, saved in PostgreSQL (table saved_data).
 * "use cache" keeps results in the server's memory, which on Vercel is usually gone by the next visit; the
 * database is shared by every server and survives. Prices are saved by the site itself (see fetchTopMarkets),
 * everything else by the daily job (scripts/daily-data.ts).
 * Always optional: without a database, or if it's down, callers fall back to asking the service directly.
 */
export type Saved<T> = { data: T; savedAt: number };

/** The saved item, however old, or null when there is none or the database is unavailable. */
export async function readSaved<T>(key: string): Promise<Saved<T> | null> {
  if (process.env.SIMPLYCHAIN_JOB) return null; // the jobs collect fresh data
  try {
    return (await readSavedItems<T>([key])).get(key) ?? null;
  } catch (err) {
    console.warn(`[saved] ${key} unavailable:`, (err as Error).message);
    return null;
  }
}

/** Several saved items in one query, by key. Throws when the database is unavailable. */
export async function readSavedItems<T>(keys: string[]): Promise<Map<string, Saved<T>>> {
  const pool = getPool();
  if (!pool) return new Map();
  const { rows } = await pool.query<{ key: string; data: T; saved_at: Date }>(
    "SELECT key, data, saved_at FROM saved_data WHERE key = ANY($1)",
    [keys],
  );
  return new Map(rows.map((r) => [r.key, { data: r.data, savedAt: r.saved_at.getTime() }]));
}

/** Saves an item, replacing the previous one. Throws when the database is unavailable. */
export async function writeSaved(key: string, data: unknown): Promise<void> {
  const pool = getPool();
  if (!pool) return;
  await pool.query(
    `INSERT INTO saved_data (key, data) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, saved_at = now()`,
    [key, JSON.stringify(data)],
  );
}
