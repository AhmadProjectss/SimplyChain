import { Pool } from "pg";

/**
 * PostgreSQL connection pool, shared by the site and the weekly job.
 * Optional: without DATABASE_URL the site reads data/weekly.json as before, so local development needs no database.
 */
let pool: Pool | null | undefined;

export function getPool(): Pool | null {
  if (pool !== undefined) return pool;
  const url = process.env.DATABASE_URL;
  if (!url) return (pool = null);
  pool = new Pool({
    connectionString: url,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    // Hosted Postgres (Neon, Supabase, RDS) requires TLS; a local server usually does not offer it.
    ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: true },
  });
  // An idle client losing its connection must not crash the process; the next query reconnects.
  pool.on("error", (err) => console.warn("[db] idle client error:", err.message));
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) await pool.end();
  pool = undefined;
}
