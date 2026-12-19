/**
 * Applies the SQL files in db/migrations, in name order, to the database in DATABASE_URL.
 * Each file runs once, in its own transaction, and is recorded in schema_migrations.
 * An advisory lock stops two runs (say, a local one and GitHub Actions) from migrating at the same time.
 * Run it from apps/web with:  npm run db:migrate
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { closePool, getPool } from "@/lib/db";

try {
  process.loadEnvFile(".env.local");
} catch {
  // no local file (as on GitHub Actions): DATABASE_URL comes from the environment
}

const DIR = join(process.cwd(), "db", "migrations");
const LOCK_ID = 7_340_116; // any fixed number, shared by every run of this script

async function main() {
  const pool = getPool();
  if (!pool) throw new Error("DATABASE_URL is not set");
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);
    await client.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const { rows } = await client.query<{ name: string }>("SELECT name FROM schema_migrations");
    const applied = new Set(rows.map((r) => r.name));
    const pending = readdirSync(DIR)
      .filter((f) => f.endsWith(".sql") && !applied.has(f))
      .sort();
    for (const file of pending) {
      await client.query("BEGIN");
      try {
        await client.query(readFileSync(join(DIR, file), "utf8"));
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
        console.log(`[migrate] applied ${file}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw new Error(`${file}: ${(err as Error).message}`);
      }
    }
    if (pending.length === 0) console.log("[migrate] up to date");
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
    client.release();
    await closePool();
  }
}

main().catch((err) => {
  console.error("[migrate] failed:", err.message);
  process.exit(1);
});
