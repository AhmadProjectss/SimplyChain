import adoption from "../../../data/adoption.json";
import saved from "../../../data/weekly.json";
import { cacheLife } from "@/lib/cache";
import { getPool } from "@/lib/db";
import { withArticleText } from "@/lib/events/articles";
import { collectCandidates } from "@/lib/news/collect";
import type { Project } from "@/lib/projects";
import { extractPartnerships } from "./extract";
import { mergePartnerships, partnershipKey, type Partnership } from "./types";

export type { Partnership } from "./types";

/**
 * Partnerships are collected by the weekly job and kept from week to week: a partnership announced
 * months ago still matters. The first run reads up to 2 years of posts; later runs read the last 3 weeks.
 */
const SEED_DAYS = 730;
const WEEKLY_DAYS = 21;

export async function buildPartnerships(
  projects: Project[],
  previous: Partnership[],
  now = Date.now(),
): Promise<{ items: Partnership[]; found: number; method: "ai" | "none" }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.info("[partnerships] no Claude key: kept the saved list");
    return { items: previous, found: 0, method: "none" };
  }
  const days = previous.length === 0 ? SEED_DAYS : WEEKLY_DAYS;
  const withBlog = projects.filter((p) => p.blogFeed);
  const candidates = await collectCandidates(withBlog, days, now, { excerptChars: 20_000, fullText: true }).then(
    withArticleText,
  );
  try {
    const found = (await extractPartnerships(candidates, now)) ?? [];
    console.info(`[partnerships] ${candidates.length} posts from the last ${days} days → ${found.length} partnerships found`);
    return { items: mergePartnerships(previous, found), found: found.length, method: "ai" };
  } catch (err) {
    console.warn("[partnerships] extraction failed, kept the saved list:", (err as Error).message);
    return { items: previous, found: 0, method: "none" };
  }
}

// ---------- Storage ----------

type Row = {
  slug: string;
  coingecko_id: string;
  project_name: string;
  partner: string;
  partner_type: Partnership["partnerType"];
  status: Partnership["status"];
  summary: string;
  evidence: string;
  source_title: string;
  source_url: string;
  source_date: Date;
  first_seen_at: Date;
};

const fromRow = (r: Row): Partnership => ({
  slug: r.slug,
  coingeckoId: r.coingecko_id,
  projectName: r.project_name,
  partner: r.partner,
  partnerType: r.partner_type,
  status: r.status,
  summary: r.summary,
  evidence: r.evidence,
  sourceTitle: r.source_title,
  sourceUrl: r.source_url,
  sourceDate: r.source_date.toISOString(),
  firstSeenAt: r.first_seen_at.toISOString(),
});

const fileList = (): Partnership[] => (saved as { partnerships?: Partnership[] }).partnerships ?? [];

/** Every saved partnership: the database when it's set up, else the data file. For the weekly job. */
export async function allSavedPartnerships(): Promise<Partnership[]> {
  const pool = getPool();
  if (pool) {
    const { rows } = await pool.query<Row>("SELECT * FROM partnerships");
    if (rows.length > 0) return rows.map(fromRow);
  }
  return fileList();
}

/** Upserts the full list in one statement, keyed by project + organisation. */
export async function savePartnerships(items: Partnership[]): Promise<void> {
  const pool = getPool();
  if (!pool || items.length === 0) return;
  await pool.query(
    `INSERT INTO partnerships (key, slug, coingecko_id, project_name, partner, partner_type, status, summary, evidence,
                               source_title, source_url, source_date, first_seen_at)
     SELECT key, slug, coingecko_id, project_name, partner, partner_type, status, summary, evidence,
            source_title, source_url, source_date, first_seen_at
       FROM jsonb_to_recordset($1::jsonb) AS t(key text, slug text, coingecko_id text, project_name text, partner text,
            partner_type text, status text, summary text, evidence text, source_title text, source_url text,
            source_date timestamptz, first_seen_at timestamptz)
     ON CONFLICT (key) DO UPDATE
       SET slug = EXCLUDED.slug, project_name = EXCLUDED.project_name, partner = EXCLUDED.partner,
           partner_type = EXCLUDED.partner_type, status = EXCLUDED.status, summary = EXCLUDED.summary,
           evidence = EXCLUDED.evidence, source_title = EXCLUDED.source_title, source_url = EXCLUDED.source_url,
           source_date = EXCLUDED.source_date, updated_at = now()`,
    [
      JSON.stringify(
        items.map((p) => ({
          key: partnershipKey(p),
          slug: p.slug,
          coingecko_id: p.coingeckoId,
          project_name: p.projectName,
          partner: p.partner,
          partner_type: p.partnerType,
          status: p.status,
          summary: p.summary,
          evidence: p.evidence,
          source_title: p.sourceTitle,
          source_url: p.sourceUrl,
          source_date: p.sourceDate,
          first_seen_at: p.firstSeenAt,
        })),
      ),
    ],
  );
}

/**
 * One project's partnerships, newest first, for its page. null = never collected (no list saved at all),
 * as opposed to [] = collected, none found.
 */
/**
 * Everything to show for a project: entries checked by hand first, in the file's order, then what the weekly
 * job found. The hand-checked file (data/adoption.json) covers what no official blog reports: Bitcoin, for
 * example, has no company behind it. Null means nothing has been collected yet.
 */
export async function getPartnerships(coingeckoId: string): Promise<Partnership[] | null> {
  const checked = (adoption as Partnership[]).filter((p) => p.coingeckoId === coingeckoId);
  const found = await getFoundPartnerships(coingeckoId);
  if (checked.length === 0) return found;
  const keys = new Set(checked.map(partnershipKey));
  return [...checked, ...(found ?? []).filter((p) => !keys.has(partnershipKey(p)))];
}

async function getFoundPartnerships(coingeckoId: string): Promise<Partnership[] | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 7 * 86_400 });

  const pool = getPool();
  if (pool) {
    try {
      const { rows } = await pool.query<Row>(
        "SELECT * FROM partnerships WHERE coingecko_id = $1 ORDER BY source_date DESC",
        [coingeckoId],
      );
      if (rows.length > 0) return rows.map(fromRow);
      const any = await pool.query("SELECT 1 FROM partnerships LIMIT 1");
      if (any.rowCount) return [];
    } catch (err) {
      // Table not created yet, or the database is down: the file still has the list.
      console.warn("[partnerships] database unavailable, using the file:", (err as Error).message);
    }
  }
  const all = (saved as { partnerships?: Partnership[] }).partnerships;
  if (!all) return null;
  return all
    .filter((p) => p.coingeckoId === coingeckoId)
    .sort((a, b) => Date.parse(b.sourceDate) - Date.parse(a.sourceDate));
}
