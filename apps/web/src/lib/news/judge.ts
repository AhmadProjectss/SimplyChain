import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Candidate } from "./collect";

/**
 * Picks this week's highlights (up to COUNT) from the candidates.
 * - With ANTHROPIC_API_KEY set: Claude judges which news matters most and writes plain sentences.
 * - Without it, or if the call fails: a simple keyword score picks them and the blog's own excerpt is shown.
 */
export type HighlightStatus = "launched" | "announced" | "in progress";

export type Highlight = {
  slug: string;
  coingeckoId: string;
  ticker: string;
  projectName: string;
  summary: string; // 1–3 plain sentences
  status: HighlightStatus;
  sourceTitle: string;
  sourceUrl: string;
  sourceKind: Candidate["kind"];
  publishedAt: string;
};

export type Highlights = {
  items: Highlight[];
  method: "ai" | "keywords";
  generatedAt: string;
};

const MODEL = "claude-opus-5-5";
export const HIGHLIGHT_COUNT = 10; // the homepage shows them in a slider, 3 at a time
const COUNT = HIGHLIGHT_COUNT;

const Pick = z.object({
  picks: z
    .array(
      z.object({
        candidate_id: z.string().describe("The id of the chosen candidate, e.g. c4"),
        summary: z.string().describe("1 to 3 short, plain sentences for a non-expert reader"),
        status: z.enum(["launched", "announced", "in progress"]),
      }),
    )
    .describe(`At most ${COUNT} picks, each from a different project, most important first`),
});

const SYSTEM = `You pick the week's most important good news about crypto projects for SimplyChain, a site that explains crypto simply to retail investors.

You receive candidate items from official sources only: each project's own blog and its GitHub software releases.

Choose up to ${COUNT} items, each from a different project, ranked by real-world importance. Good picks: a major upgrade or feature going live, a real partnership or institutional adoption, a big product launch, meaningful growth in usage. Weak picks: routine maintenance releases, bug-fix-only releases, event recaps, hiring posts, newsletters, community calls, marketing with no concrete change. Skip anything negative (hacks, outages, delays): this section is for positive developments only. If fewer items are worth showing, return fewer.

For each pick write 1 to 3 short sentences:
- Plain words a beginner understands. Explain any technical term in a few words, or leave it out.
- Say what happened and why it matters to the network or its users.
- Use only facts stated in the item. Do not add numbers, names or claims that aren't there. No hype, no price talk, no advice.
Set status: "launched" if it is live or released now, "in progress" if it is rolling out or in testing, "announced" if it is only planned.`;

export async function judge(candidates: Candidate[]): Promise<Highlights> {
  if (candidates.length === 0) return { items: [], method: "keywords", generatedAt: new Date().toISOString() };
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await judgeWithClaude(candidates);
    } catch (err) {
      console.warn("[news] AI judge unavailable, using keyword picks:", (err as Error).message);
    }
  }
  return judgeWithKeywords(candidates);
}

async function judgeWithClaude(candidates: Candidate[]): Promise<Highlights> {
  const client = new Anthropic();
  const list = candidates
    .map(
      (c) =>
        `<item id="${c.id}" project="${c.projectName}" source="${c.kind === "blog" ? "official blog" : "GitHub release"}" date="${c.publishedAt.slice(0, 10)}">\n<title>${c.title}</title>\n<excerpt>${c.excerpt}</excerpt>\n</item>`,
    )
    .join("\n");

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(Pick) },
    system: SYSTEM,
    messages: [{ role: "user", content: `Candidates from the last 7 days:\n\n${list}` }],
  });

  if (response.stop_reason === "refusal") throw new Error("the model declined");
  if (response.stop_reason === "max_tokens") throw new Error("the answer was cut off");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("no structured answer");

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const seen = new Set<string>();
  const items: Highlight[] = [];
  for (const pick of parsed.picks) {
    const c = byId.get(pick.candidate_id);
    if (!c || seen.has(c.slug) || !pick.summary.trim()) continue; // ignore unknown ids and repeat projects
    seen.add(c.slug);
    items.push(toHighlight(c, pick.summary.trim(), pick.status));
    if (items.length === COUNT) break;
  }
  return { items, method: "ai", generatedAt: new Date().toISOString() };
}

// ---------- Keyword fallback ----------

const GOOD = [
  [/mainnet|goes live|is live|now live|is here|now available|available (now|on)|launch(es|ed)?\b|activat|rolls? out/i, 4],
  [/upgrade|hard ?fork|release|introduc|new feature|unveil|migrat/i, 3],
  [/partner|integrat|adopt|bank|institution|enterprise|government|fund\b|etf/i, 3],
  [/record|milestone|growth|surpass|million|billion/i, 2],
] as const;
const DULL = /recap|newsletter|community call|hiring|job|weekly|monthly|digest|roundup|webinar|ama\b|bug ?fix|patch|hotfix/i;
const BAD =/hack|exploit|outage|incident|vulnerab|halt|delay|postpone|lawsuit/i;

function judgeWithKeywords(candidates: Candidate[]): Highlights {
  // Without AI, raw release notes are too technical to show a beginner, so only blog posts are used.
  // Fewer cards is better than unreadable ones.
  const scored = candidates
    .filter((c) => c.kind === "blog" && c.excerpt.length >= 40 && mentionsProject(c))
    .map((c) => {
      const t = `${c.title} ${c.excerpt}`;
      let score = GOOD.reduce((s, [re, pts]) => s + (re.test(t) ? pts : 0), 0);
      if (DULL.test(c.title)) score -= 4;
      if (BAD.test(t)) score -= 10;
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || Date.parse(b.c.publishedAt) - Date.parse(a.c.publishedAt));

  const seen = new Set<string>();
  const items: Highlight[] = [];
  for (const { c } of scored) {
    if (seen.has(c.slug)) continue;
    seen.add(c.slug);
    const status: HighlightStatus = /is live|now live|goes live|launched|released/i.test(c.title) ? "launched" : "announced";
    items.push(toHighlight(c, firstSentences(c.excerpt) || c.title, status));
    if (items.length === COUNT) break;
  }
  return { items, method: "keywords", generatedAt: new Date().toISOString() };
}

/**
 * Some official blogs also post general market news (an exchange's blog writing about Bitcoin, say).
 * Without AI to judge relevance, a post must at least name its project or ticker.
 */
function mentionsProject(c: Candidate): boolean {
  const t = `${c.title} ${c.excerpt}`;
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [c.projectName, c.ticker].some((name) => name && new RegExp(`\\b${escape(name)}\\b`, "i").test(t));
}

function firstSentences(s: string, max = 220): string {
  const sentences = s.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = "";
  for (const x of sentences) {
    if ((out + x).length > max) break;
    out += x;
  }
  return out.trim() || (s.length > max ? s.slice(0, max).replace(/\s+\S*$/, "") + "…" : s);
}

function toHighlight(c: Candidate, summary: string, status: HighlightStatus): Highlight {
  return {
    slug: c.slug,
    coingeckoId: c.coingeckoId,
    ticker: c.ticker,
    projectName: c.projectName,
    summary,
    status,
    sourceTitle: c.title,
    sourceUrl: c.url,
    sourceKind: c.kind,
    publishedAt: c.publishedAt,
  };
}
