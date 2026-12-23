import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Candidate } from "@/lib/news/collect";
import { isAboutProject, RELEVANCE_RULE } from "@/lib/news/relevance";
import type { Partnership } from "./types";

/**
 * Finds partnerships with governments, financial institutions and large companies in official blog posts.
 * Claude only: judging what is a real partnership (and with whom) needs reading, not keywords. Without the
 * Claude key nothing new is found and the saved list stays as it is.
 * Every partnership must quote the words it comes from, and the quote is checked against the post.
 */
const MODEL = "claude-opus-5-5";
const PASSAGE_CHARS = 3000;
const BATCH_CHARS = 100_000;

/** Posts that might mention a partnership; the rest aren't worth sending. */
const HINT =
  /partner|collaborat|integrat|government|ministry|minist|central bank|\bbank|municipal|city of|public sector|agency|institution|enterprise|asset manager|fund\b|pilot|memorandum|\bmou\b|agreement|adopt|selects|chooses|teams up|joins forces|alliance|consortium/i;

const Found = z.object({
  partnerships: z.array(
    z.object({
      candidate_id: z.string().describe("The id of the post it comes from, e.g. c4"),
      partner: z.string().describe("The organisation's name, as the post writes it"),
      partner_type: z.enum(["government", "financial", "enterprise", "other"]),
      status: z.enum(["announced", "live", "in use"]),
      summary: z.string().describe("One plain, neutral sentence: what the partnership is"),
      evidence: z.string().describe("The exact words from the post that state the partnership, copied character for character"),
    }),
  ),
});

const SYSTEM = `You list partnerships between crypto projects and established organisations, for SimplyChain, a site that explains crypto projects simply. The site is information only: no hype, no opinions, no price talk, no advice.

You receive official blog posts. List each partnership a post states between the project it is listed under and one of:
- government: a government, ministry, regulator, central bank, city or other public body;
- financial: a bank, asset manager, payment company, stock exchange, insurer or other established financial firm;
- enterprise: a large, well-known company outside crypto, or a university;
- other: any other established organisation outside crypto (an NGO, a standards body).

Rules:
- ${RELEVANCE_RULE}
- Skip crypto-native partners: other blockchains and protocols, crypto exchanges, wallets, crypto funds and market makers, ecosystem startups. Skip sponsorships, hackathons, conference appearances, grants, listings and hiring.
- status: "announced" for an agreement, memorandum, pilot plan or intention; "live" when the post says it has launched, is integrated or is available; "in use" only when the post reports real use, such as users, transactions or money handled.
- Write the summary in plain words a beginner understands, stating only what the post says.
- evidence must be copied exactly from the post.
- One entry per organisation per post. If a post names no such partner, list nothing for it.`;

export async function extractPartnerships(candidates: Candidate[], now = Date.now()): Promise<Partnership[] | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const posts = candidates.filter((c) => c.kind === "blog" && isAboutProject(c) && HINT.test(`${c.title} ${c.excerpt}`));
  if (posts.length === 0) return [];
  const items: Partnership[] = [];
  for (const batch of batches(posts)) items.push(...(await extractBatch(batch, now)));
  return items;
}

async function extractBatch(posts: Candidate[], now: number): Promise<Partnership[]> {
  const client = new Anthropic();
  const list = posts
    .map(
      (c) =>
        `<post id="${c.id}" project="${c.projectName}" published="${c.publishedAt.slice(0, 10)}">\n<title>${c.title}</title>\n<text>${hintPassages(c.excerpt)}</text>\n</post>`,
    )
    .join("\n");

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(Found) },
    system: SYSTEM,
    messages: [{ role: "user", content: list }],
  });
  if (response.stop_reason === "refusal") throw new Error("the model declined");
  if (response.stop_reason === "max_tokens") throw new Error("the answer was cut off");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("no structured answer");

  const byId = new Map(posts.map((c) => [c.id, c]));
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  const out: Partnership[] = [];
  for (const p of parsed.partnerships) {
    const c = byId.get(p.candidate_id);
    if (!c || !p.partner.trim() || !p.summary.trim()) continue;
    // The partnership must be stated in the post: drop anything the quote doesn't back up.
    if (!p.evidence.trim() || !norm(`${c.title} ${c.excerpt}`).includes(norm(p.evidence))) continue;
    out.push({
      slug: c.slug,
      coingeckoId: c.coingeckoId,
      projectName: c.projectName,
      partner: p.partner.trim(),
      partnerType: p.partner_type,
      status: p.status,
      summary: p.summary.trim(),
      evidence: p.evidence.trim(),
      sourceTitle: c.title,
      sourceUrl: c.url,
      sourceDate: c.publishedAt,
      firstSeenAt: new Date(now).toISOString(),
    });
  }
  return out;
}

/** Groups posts into requests of at most BATCH_CHARS. */
function batches(posts: Candidate[]): Candidate[][] {
  const out: Candidate[][] = [];
  let size = Infinity;
  for (const c of posts) {
    const len = hintPassages(c.excerpt).length + 300;
    if (size + len > BATCH_CHARS) {
      out.push([]);
      size = 0;
    }
    out[out.length - 1].push(c);
    size += len;
  }
  return out;
}

/** The start of the post plus the parts around partnership words, to keep the request small. */
function hintPassages(text: string): string {
  if (text.length <= PASSAGE_CHARS) return text;
  const ranges: [number, number][] = [[0, 600]];
  for (const m of text.matchAll(new RegExp(HINT.source, "gi"))) {
    const s = Math.max(0, (m.index ?? 0) - 400);
    const e = Math.min(text.length, (m.index ?? 0) + 400);
    const last = ranges[ranges.length - 1];
    if (s <= last[1]) last[1] = Math.max(last[1], e);
    else ranges.push([s, e]);
  }
  return ranges
    .map(([s, e]) => text.slice(s, e))
    .join(" … ")
    .slice(0, PASSAGE_CHARS);
}
