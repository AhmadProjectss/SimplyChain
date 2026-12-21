import { PROJECTS, type Project } from "@/lib/projects";
import { mapLimit } from "@/lib/util/pool";

/**
 * Collects this week's candidate news for the homepage highlights, from free official sources:
 * - each project's own blog (RSS feed), and
 * - releases in its main GitHub repository (a release means code has actually shipped).
 * A source that fails is skipped; the others still count.
 */
export type Candidate = {
  id: string; // short id the judge refers to, e.g. "c7"
  slug: string;
  coingeckoId: string;
  ticker: string;
  projectName: string;
  kind: "blog" | "release";
  title: string;
  url: string;
  publishedAt: string; // ISO date
  excerpt: string; // plain text, trimmed
};

const DAY = 86_400_000;
const EXCERPT_CHARS = 500;
const UA = "SimplyChain/0.1 (crypto research site; weekly highlights)";

/**
 * The projects whose news we collect live (when the weekly file is missing or stale): the hand-reviewed projects,
 * whose sources are known up front.
 * Looking up sources for all covered coins takes minutes on free rate limits, longer than a page request may
 * run, so the weekly data job (scripts/weekly-data.ts) covers them instead.
 */
export async function newsProjects(): Promise<Project[]> {
  return PROJECTS;
}

/** Text options: the highlights need a short excerpt; the events page reads the full text for future dates. */
export type TextOptions = { excerptChars: number; fullText: boolean };
const HIGHLIGHT_TEXT: TextOptions = { excerptChars: EXCERPT_CHARS, fullText: false };

export async function collectCandidates(
  projects: Project[],
  days = 7,
  now = Date.now(),
  opts: TextOptions = HIGHLIGHT_TEXT,
): Promise<Candidate[]> {
  const since = now - days * DAY;
  const perProject = await mapLimit(projects, 8, async (p) => {
    const [blog, releases] = await Promise.all([
      p.blogFeed ? fromBlog(p, opts).catch(warn(`blog ${p.slug}`)) : [],
      p.github ? fromReleases(p, opts).catch(warn(`releases ${p.slug}`)) : [],
    ]);
    return [...blog, ...releases].filter((c) => Date.parse(c.publishedAt) >= since);
  });
  return perProject
    .flat()
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .map((c, i) => ({ ...c, id: `c${i + 1}` }));
}

function warn(what: string) {
  return (err: unknown): Candidate[] => {
    console.warn(`[news] ${what} unavailable:`, (err as Error).message);
    return [];
  };
}

// ---------- Blog (RSS 2.0 or Atom) ----------

async function fromBlog(p: Project, opts: TextOptions): Promise<Candidate[]> {
  const res = await fetch(p.blogFeed!, { headers: { "user-agent": UA, accept: "application/rss+xml, application/xml" }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/g) ?? [];
  return items.slice(0, 30).flatMap((item) => {
    const title = text(tag(item, "title"));
    const url = (tag(item, "link") || /<link[^>]*href="([^"]+)"/.exec(item)?.[1] || "").replace(/&amp;/g, "&");
    const date = tag(item, "pubDate") || tag(item, "published") || tag(item, "updated") || tag(item, "dc:date");
    const short = tag(item, "description") || tag(item, "summary");
    const full = tag(item, "content:encoded") || tag(item, "content");
    const body = opts.fullText ? full || short : short || full;
    const time = Date.parse(date);
    if (!title || !url || Number.isNaN(time)) return [];
    return [
      {
        id: "",
        slug: p.slug,
        coingeckoId: p.coingeckoId,
        ticker: p.ticker,
        projectName: p.name,
        kind: "blog" as const,
        title,
        url: url.trim(),
        publishedAt: new Date(time).toISOString(),
        excerpt: clip(text(body), opts.excerptChars),
      },
    ];
  });
}

/** Inner content of the first <name>…</name>, with CDATA unwrapped. */
function tag(xml: string, name: string): string {
  const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(xml);
  if (!m) return "";
  return m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1").trim();
}

// ---------- GitHub releases ----------

type Release = { name: string | null; tag_name: string; html_url: string; body: string | null; published_at: string | null; draft: boolean; prerelease: boolean };

async function fromReleases(p: Project, opts: TextOptions): Promise<Candidate[]> {
  const headers: Record<string, string> = { accept: "application/vnd.github+json", "user-agent": UA };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${p.github}/releases?per_page=10`, { headers, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const releases = (await res.json()) as Release[];
  return releases
    .filter((r) => !r.draft && !r.prerelease && r.published_at)
    .map((r) => ({
      id: "",
      slug: p.slug,
      coingeckoId: p.coingeckoId,
      ticker: p.ticker,
      projectName: p.name,
      kind: "release" as const,
      title: `${p.name} software release ${r.name?.trim() || r.tag_name}`,
      url: r.html_url,
      publishedAt: r.published_at!,
      excerpt: clip(markdownToText(r.body ?? "").replace(/\s+/g, " ").trim(), opts.excerptChars),
    }));
}

function markdownToText(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\bby @[\w-]+ in\b/g, " ")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>|]/g, " ");
}

// ---------- Text helpers ----------

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** HTML → plain text: drop tags, decode common entities, collapse whitespace. */
function text(html: string): string {
  return html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === "#") {
        const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/<[^>]+>/g, " ") // again: some feeds encode their HTML (&lt;div&gt;), which only becomes tags once decoded
    .replace(/\s+/g, " ")
    .trim();
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max) + "…";
}
