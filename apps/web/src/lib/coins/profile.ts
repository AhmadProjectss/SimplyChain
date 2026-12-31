import { cacheLife } from "@/lib/cache";
import { cgFetch } from "@/lib/market/coingecko";
import { readSavedItems } from "@/lib/saved";

/**
 * Automatic profile for any covered coin, from free sources:
 * - CoinGecko: description, categories, website and code repository links;
 * - GitHub: the main repository when CoinGecko only names an organisation;
 * - the project's own website: its blog's RSS feed, if it has one;
 * - DeFiLlama: its chain and fees pages, accepted only when DeFiLlama names the same CoinGecko id.
 * The daily job saves the result in the database and looks it up again once a week. A lookup that finds nothing returns null; one that fails throws
 * (so the failure isn't cached) and the caller treats it as unknown.
 */
export type AutoProfile = {
  name: string;
  ticker: string;
  summary: string;
  category: string;
  homepage: string | null;
  github: string | null; // "owner/repo"
  blogFeed: string | null;
  defillamaChain: string | null;
  defillamaFees: string | null;
};

const WEEK = { stale: 3600, revalidate: 7 * 86_400, expire: 30 * 86_400 };
const UA = "SimplyChain/0.1 (crypto research site)";
const TIMEOUT = 15_000; // a slow source must not hold up the page

type CgCoin = {
  id: string;
  name: string;
  symbol: string;
  categories: (string | null)[];
  description: { en?: string };
  links: { homepage?: string[]; repos_url?: { github?: string[] } };
};

async function fetchCoin(id: string): Promise<CgCoin> {
  "use cache";
  cacheLife(WEEK);
  return cgFetch<CgCoin>(
    `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`,
  );
}

/** The saved profile, or a live lookup when there is none yet (a coin that just entered the list). */
export async function getAutoProfile(id: string): Promise<AutoProfile | null> {
  const saved = process.env.SIMPLYCHAIN_JOB ? null : await savedProfile(id).catch(soft(`${id} saved profile`));
  return saved ?? collectAutoProfile(id);
}

async function savedProfile(id: string): Promise<AutoProfile | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 86_400 });
  const key = `profile:${id}`;
  return (await readSavedItems<AutoProfile>([key])).get(key)?.data ?? null;
}

/** Looks the profile up in the sources above. */
export async function collectAutoProfile(id: string): Promise<AutoProfile | null> {
  let coin: CgCoin;
  try {
    coin = await fetchCoin(id);
  } catch (err) {
    console.warn(`[profile] ${id} unavailable:`, (err as Error).message);
    return null;
  }
  const homepages = (coin.links.homepage ?? []).filter((u) => /^https?:\/\//.test(u));
  const [github, blogFeed, llama] = await Promise.all([
    findMainRepo(coin.links.repos_url?.github ?? []).catch(soft(`${id} repo`)),
    findBlogFeed(homepages).catch(soft(`${id} blog feed`)),
    findDefiLlama(id, coin.name).catch(soft(`${id} DeFiLlama`)),
  ]);
  return {
    name: coin.name,
    ticker: coin.symbol.toUpperCase(),
    summary: summarize(coin.description.en ?? ""),
    category: peerGroup(coin.categories.filter((c): c is string => !!c)),
    homepage: homepages[0] ?? null,
    github,
    blogFeed,
    defillamaChain: llama?.chain ?? null,
    defillamaFees: llama?.fees ?? null,
  };
}

function soft(what: string) {
  return (err: unknown) => {
    console.warn(`[profile] ${what} unavailable:`, (err as Error).message);
    return null;
  };
}

// ---------- Summary and category ----------

/** First one or two sentences of CoinGecko's description, as plain text. */
function summarize(html: string): string {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&rsquo;/g, "’")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  const sentences = text.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    if (out && (out + s).length > 260) break;
    out += s;
    if (out.length > 140) break;
  }
  return out.trim();
}

// First match wins, so more specific groups come first.
const PEER_GROUPS: [RegExp, string][] = [
  [/^Meme/i, "Meme coin"],
  [/Layer 2|Rollup/i, "Layer 2"],
  [/^Oracle/i, "Oracle"],
  [/Centralized Exchange/i, "Exchange token"],
  [/Decentralized Exchange|DEX Aggregator|Perpetuals/i, "Exchange (DEX)"],
  [/Lending|Borrowing/i, "Lending"],
  [/Real World Assets|Tokenized (Gold|Treasury|Commodities)/i, "Real-world assets"],
  [/Privacy/i, "Privacy"],
  [/Artificial Intelligence|AI Agents/i, "AI"],
  [/Layer 1|Smart Contract Platform/i, "Layer 1"],
  [/Exchange-based Tokens/i, "Exchange token"],
  [/Interoperability|Cross-chain/i, "Interoperability"],
  [/Storage/i, "Storage"],
  [/Payment/i, "Payments"],
  [/Gaming|GameFi/i, "Gaming"],
  [/Decentralized Finance|DeFi/i, "DeFi"],
];

function peerGroup(categories: string[]): string {
  for (const [re, group] of PEER_GROUPS) if (categories.some((c) => re.test(c))) return group;
  return "Crypto";
}

// ---------- GitHub ----------

type GhRepo = { full_name: string; fork: boolean; archived: boolean; stargazers_count: number; pushed_at: string };

const YEAR_MS = 365 * 86_400_000;
const isActive = (r: GhRepo) => !r.archived && Date.parse(r.pushed_at) > Date.now() - YEAR_MS;
const byStars = (a: GhRepo, b: GhRepo) => b.stargazers_count - a.stargazers_count;

function ghHeaders(): Record<string, string> {
  const h: Record<string, string> = { accept: "application/vnd.github+json", "user-agent": UA };
  if (process.env.GITHUB_TOKEN) h.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/**
 * The project's main code repository, as "owner/repo".
 * CoinGecko's repo links are often out of date (old, archived or moved repositories), so each listed repo is
 * checked on GitHub, in the order CoinGecko lists them (the first is usually the main one):
 * 1. the first listed repo that is active (not archived, code pushed in the last year). Forks count here:
 *    some projects, like Litecoin, are forks of another chain's code;
 * 2. else the first listed repo that isn't archived, even if quiet (low activity is an honest signal);
 * 3. else the owner's most-starred active repo that isn't a fork.
 */
async function findMainRepo(urls: string[]): Promise<string | null> {
  "use cache";
  cacheLife(WEEK);
  const listed: string[] = [];
  const owners: string[] = [];
  for (const url of urls) {
    const m = /github\.com\/([\w.-]+)(?:\/([\w.-]+))?/i.exec(url);
    if (!m) continue;
    if (!owners.includes(m[1])) owners.push(m[1]);
    if (m[2]) listed.push(`${m[1]}/${m[2].replace(/\.git$/, "")}`);
  }

  const repos = (await Promise.all(listed.slice(0, 6).map(getRepo))).filter((r): r is GhRepo => !!r);
  // GitHub follows renames, so full_name is the repo's current name.
  const best = repos.find(isActive) ?? repos.find((r) => !r.archived);
  if (best) return best.full_name;

  for (const owner of owners.slice(0, 2)) {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=pushed`, {
      headers: ghHeaders(),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (res.status === 404) continue;
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const top = ((await res.json()) as GhRepo[]).filter((r) => !r.fork && isActive(r)).sort(byStars)[0];
    if (top) return top.full_name;
  }
  return null;
}

async function getRepo(fullName: string): Promise<GhRepo | null> {
  const res = await fetch(`https://api.github.com/repos/${fullName}`, { headers: ghHeaders(), signal: AbortSignal.timeout(TIMEOUT) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return (await res.json()) as GhRepo;
}

// ---------- Blog feed ----------

/**
 * The project's blog RSS/Atom feed, found from its website. Only feeds with a post in the last 6 months count,
 * and not news wires (some sites, often exchanges, link a feed of general crypto news, dozens of items a day).
 */
async function findBlogFeed(homepages: string[]): Promise<string | null> {
  "use cache";
  cacheLife(WEEK);
  for (const home of homepages.slice(0, 2)) {
    const html = await getText(home);
    if (!html) continue;
    const direct = feedLinks(html, home);
    // No feed on the home page: follow its blog link once.
    const blogPage = direct.length ? null : blogLink(html, home);
    const candidates = blogPage ? [...mediumFeed(blogPage), ...feedLinks((await getText(blogPage)) ?? "", blogPage)] : direct;
    for (const feed of candidates.slice(0, 3)) if (await isActiveFeed(feed)) return feed;
  }
  return null;
}

async function getText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

function feedLinks(html: string, base: string): string[] {
  const out: string[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (!/type=["']application\/(rss|atom)\+xml["']/i.test(tag)) continue;
    const href = /href=["']([^"']+)["']/i.exec(tag)?.[1];
    if (href) out.push(absolute(href, base));
  }
  return out.filter((u) => !/comments/i.test(u));
}

function blogLink(html: string, base: string): string | null {
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)) {
    const href = absolute(m[1], base);
    if (/\/\/blog\.|\/blog\/?$|\/blog\/?\?|\/news\/?$|medium\.com\//i.test(href)) return href;
  }
  return null;
}

function mediumFeed(url: string): string[] {
  const m = /medium\.com\/(@?[\w.-]+)/i.exec(url);
  return m ? [`https://medium.com/feed/${m[1]}`] : [];
}

function absolute(href: string, base: string): string {
  try {
    return new URL(href.replace(/&amp;/g, "&"), base).toString();
  } catch {
    return href;
  }
}

async function isActiveFeed(url: string): Promise<boolean> {
  const xml = await getText(url);
  if (!xml || !/<(item|entry)[\s>]/.test(xml)) return false;
  const dates = [...xml.matchAll(/<(pubDate|published|updated)>([^<]+)</g)].map((m) => Date.parse(m[2])).filter(Number.isFinite);
  const lastWeek = dates.filter((d) => d > Date.now() - 7 * 86_400_000).length;
  return dates.length > 0 && Math.max(...dates) > Date.now() - 183 * 86_400_000 && lastWeek <= 15;
}

// ---------- DeFiLlama ----------

type LlamaChain = { name: string; gecko_id: string | null };

async function fetchLlamaChains(): Promise<LlamaChain[]> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86_400, expire: 7 * 86_400 });
  const res = await fetch("https://api.llama.fi/v2/chains", { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`DeFiLlama ${res.status}`);
  return ((await res.json()) as LlamaChain[]).map((c) => ({ name: c.name, gecko_id: c.gecko_id }));
}

/** DeFiLlama names for this coin: its chain (for TVL) and its fees page, matched by CoinGecko id. */
async function findDefiLlama(id: string, name: string): Promise<{ chain: string | null; fees: string | null }> {
  "use cache";
  cacheLife(WEEK);
  const chain = (await fetchLlamaChains()).find((c) => c.gecko_id === id)?.name ?? null;
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const tries = [...new Set([chain && slugify(chain), id, slugify(name)].filter((s): s is string => !!s))];
  for (const slug of tries) {
    const res = await fetch(
      `https://api.llama.fi/summary/fees/${slug}?dataType=dailyFees&excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true`,
      { signal: AbortSignal.timeout(TIMEOUT) },
    );
    if (!res.ok) continue;
    const summary = (await res.json().catch(() => null)) as { gecko_id?: string | null } | null;
    if (summary?.gecko_id === id) return { chain, fees: slug };
  }
  return { chain, fees: null };
}
