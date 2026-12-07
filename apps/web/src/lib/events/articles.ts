import type { Candidate } from "@/lib/news/collect";
import { mapLimit } from "@/lib/util/pool";

/**
 * Many blog feeds carry only a one-line summary, and the date of an upgrade or vote is in the article itself.
 * For the newest blog posts with a short text, read the article page and use its text instead.
 * A page that fails keeps the feed text.
 */
const PER_PROJECT = 8;
const SHORT = 1500;

export async function withArticleText(candidates: Candidate[]): Promise<Candidate[]> {
  const counts = new Map<string, number>();
  const toRead = new Set<string>();
  for (const c of candidates) {
    // candidates are newest first
    if (c.kind !== "blog" || c.excerpt.length >= SHORT) continue;
    const n = counts.get(c.slug) ?? 0;
    if (n >= PER_PROJECT) continue;
    counts.set(c.slug, n + 1);
    toRead.add(c.id);
  }
  return mapLimit(candidates, 8, async (c) => {
    if (!toRead.has(c.id)) return c;
    const text = await articleText(c.url);
    return text && text.length > c.excerpt.length ? { ...c, excerpt: text.slice(0, 20_000) } : c;
  });
}

async function articleText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "SimplyChain/0.1 (crypto research site; upcoming events)", accept: "text/html" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const main = /<article[\s>][\s\S]*<\/article>/i.exec(html)?.[0] ?? /<main[\s>][\s\S]*<\/main>/i.exec(html)?.[0] ?? html;
    return main
      .replace(/<(script|style|noscript|svg|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, ". ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&#39;|&rsquo;|&#x27;/g, "’")
      .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
      .replace(/&[a-z#0-9]+;/gi, " ")
      .replace(/\s+/g, " ")
      .replace(/(\.\s*){2,}/g, ". ")
      .replace(/\s+([,.;:)])/g, "$1")
      .replace(/\(\s+/g, "(")
      .trim();
  } catch {
    return null;
  }
}
