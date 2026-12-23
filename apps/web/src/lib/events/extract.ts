import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Candidate } from "@/lib/news/collect";
import { isAboutProject, RELEVANCE_RULE } from "@/lib/news/relevance";
import { findDates, mentionsDate, sentenceAt } from "./dates";
import type { EventCertainty, EventKind, UpcomingEvent } from "./types";

/**
 * Finds dated upcoming events in official posts and release notes.
 * - With ANTHROPIC_API_KEY set: Claude reads the passages that mention dates and lists the events, in neutral words.
 *   Every event must quote the words that state its date, and the quote is checked against the source text.
 * - Without it, or if the call fails: sentences that contain a full date in the window and an event word.
 */
export type Extraction = { items: UpcomingEvent[]; method: "ai" | "keywords" };

const MODEL = "claude-opus-5-5";
const PASSAGE_CHARS = 2500;
const BATCH_CHARS = 100_000; // per request, so a week with many sources is split into a few calls

export async function extractEvents(candidates: Candidate[], from: Date, to: Date): Promise<Extraction> {
  const withDates = candidates.filter((c) => mentionsDate(c.excerpt));
  if (withDates.length === 0) return { items: [], method: "keywords" };
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const relevant = withDates.filter((c) => mentionsWindow(c, from, to));
      const items: UpcomingEvent[] = [];
      for (const batch of batches(relevant)) items.push(...(await extractWithClaude(batch, from, to)));
      return { items, method: "ai" };
    } catch (err) {
      console.warn("[events] AI extraction unavailable, using keyword scan:", (err as Error).message);
    }
  }
  return { items: extractWithKeywords(withDates, from, to), method: "keywords" };
}

// ---------- Claude ----------

const KINDS = ["upgrade", "governance", "unlock", "launch", "deadline", "release", "other"] as const;

const Found = z.object({
  events: z.array(
    z.object({
      candidate_id: z.string().describe("The id of the item the event comes from, e.g. c4"),
      title: z.string().describe("Short neutral name of the event, at most 8 words"),
      description: z.string().describe("One plain, neutral sentence: what will happen"),
      date: z.string().describe("YYYY-MM-DD. For a month-only date, the first day of that month"),
      precision: z.enum(["day", "month"]),
      certainty: z.enum(["confirmed", "estimated"]),
      kind: z.enum(KINDS),
      evidence: z.string().describe("The exact words from the item that state the date, copied character for character"),
    }),
  ),
});

const SYSTEM = `You list upcoming dated events for SimplyChain, a site that explains crypto projects simply. The page is information only: it never predicts prices and never gives financial advice.

You receive passages from official sources only: each project's own blog and its GitHub release notes. List every event that the passages date between the window start and end you are given: network upgrades and hard forks (mainnet or testnet), governance votes, token unlocks, product or network launches, end-of-support and regulatory deadlines, and major software releases.

Rules:
- Include events whether they are positive or negative for the project. Unlocks, shutdowns and delays count.
- ${RELEVANCE_RULE}
- Skip conferences, webinars, AMAs, hackathons, community calls, grant or job application deadlines, and anything dated outside the window.
- If an event appears in several items, list it once, with the date from the newest item (dates are often rescheduled).
- certainty: "confirmed" when the project states a specific date it has set; "estimated" when it says expected, targeted, tentative, around, no earlier than, or gives only a month or range.
- precision: "month" when only the month is known.
- Write in plain words a beginner understands. State only what the passage says. No hype, no opinions on whether the event is good or bad, no words like opportunity, bullish, bearish, catalyst, buy or sell, nothing about price.
- evidence must be copied exactly from the passage.
If no passage dates an event in the window, return an empty list.`;

async function extractWithClaude(candidates: Candidate[], from: Date, to: Date): Promise<UpcomingEvent[]> {
  const client = new Anthropic();
  const passages = new Map(candidates.map((c) => [c.id, datePassages(c.excerpt)]));
  const list = candidates
    .map(
      (c) =>
        `<item id="${c.id}" project="${c.projectName}" source="${c.kind === "blog" ? "official blog" : "GitHub release notes"}" published="${c.publishedAt.slice(0, 10)}">\n<title>${c.title}</title>\n<passages>${passages.get(c.id)}</passages>\n</item>`,
    )
    .join("\n");

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(Found) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Window: ${iso(from)} to ${iso(to)} (today is ${iso(from)}).\n\n${list}`,
      },
    ],
  });
  if (response.stop_reason === "refusal") throw new Error("the model declined");
  if (response.stop_reason === "max_tokens") throw new Error("the answer was cut off");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("no structured answer");

  const byId = new Map(candidates.map((c) => [c.id, c]));
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  const items: UpcomingEvent[] = [];
  for (const e of parsed.events) {
    const c = byId.get(e.candidate_id);
    if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
    // The date must be stated in the source: drop anything the quote doesn't back up.
    if (!e.evidence.trim() || !norm(c.excerpt).includes(norm(e.evidence))) continue;
    if (!inWindow(e.date, e.precision, from, to)) continue;
    items.push({
      slug: c.slug,
      coingeckoId: c.coingeckoId,
      ticker: c.ticker,
      projectName: c.projectName,
      title: e.title.trim(),
      description: e.description.trim(),
      date: e.precision === "month" ? `${e.date.slice(0, 7)}-01` : e.date,
      precision: e.precision,
      certainty: e.precision === "month" ? "estimated" : e.certainty,
      kind: e.kind,
      sourceLabel: c.kind === "blog" ? "Official blog" : "GitHub release",
      sourceUrl: c.url,
      sourceDate: c.publishedAt,
    });
  }
  return items;
}

/** Does the item mention a date in the window: a full date, or a month or quarter that overlaps it? */
function mentionsWindow(c: Candidate, from: Date, to: Date): boolean {
  if (findDates(c.excerpt, c.publishedAt).some((d) => inWindow(d.date, "day", from, to))) return true;
  const names: string[] = [];
  for (let t = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), 1); t <= to.getTime(); ) {
    const d = new Date(t);
    names.push(d.toLocaleString("en-US", { month: "long", timeZone: "UTC" }));
    names.push(`Q${Math.floor(d.getUTCMonth() / 3) + 1} ?${d.getUTCFullYear()}`);
    t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  }
  return new RegExp(`\\b(${names.join("|")})\\b`, "i").test(c.excerpt);
}

/** Groups items into requests of at most BATCH_CHARS, keeping each project's items together. */
function batches(candidates: Candidate[]): Candidate[][] {
  const sorted = [...candidates].sort((a, b) => a.slug.localeCompare(b.slug));
  const out: Candidate[][] = [];
  let size = Infinity;
  for (const c of sorted) {
    const len = Math.min(c.excerpt.length, PASSAGE_CHARS) + 300;
    const last = out[out.length - 1];
    if (size + len > BATCH_CHARS && !(last && last[last.length - 1].slug === c.slug)) {
      out.push([]);
      size = 0;
    }
    out[out.length - 1].push(c);
    size += len;
  }
  return out;
}

/** Only the parts of a text around date mentions, to keep the request small. */
function datePassages(text: string): string {
  const re = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b|\bQ[1-4] ?20\d{2}\b|\b20\d{2}-\d{2}-\d{2}\b/gi;
  const ranges: [number, number][] = [];
  for (const m of text.matchAll(re)) {
    const s = Math.max(0, (m.index ?? 0) - 350);
    const e = Math.min(text.length, (m.index ?? 0) + 350);
    const last = ranges[ranges.length - 1];
    if (last && s <= last[1]) last[1] = e;
    else ranges.push([s, e]);
  }
  return ranges
    .map(([s, e]) => text.slice(s, e))
    .join(" … ")
    .slice(0, PASSAGE_CHARS);
}

// ---------- Keyword fallback ----------

const KIND_WORDS: [RegExp, EventKind][] = [
  [/\bunlock|vesting/i, "unlock"],
  [/\bvot(e|ing)\b|proposal|referendum|governance/i, "governance"],
  [/upgrade|hard ?fork|\bfork\b|activat/i, "upgrade"],
  [/deadline|deprecat|sunset|end of (life|support)|shut ?down|regulat|complian/i, "deadline"],
  [/launch|mainnet|go(es)? live|goes into effect/i, "launch"],
  [/release|version \d|\bv\d+\.\d+/i, "release"],
];
const SKIP = /conference|summit|webinar|\bama\b|hackathon|meetup|workshop|livestream|spaces?\b|apply|applications?|registr|tickets?|office hours|community call|deadline to submit|submissions?/i;
const ESTIMATED = /expect|estimat|tentativ|target|planned|around|approximately|no earlier than|subject to|\bcould\b|\bmay\b|likely|\baim/i;

function extractWithKeywords(candidates: Candidate[], from: Date, to: Date): UpcomingEvent[] {
  const items: UpcomingEvent[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    // Without AI, raw release notes are too technical to show a beginner: blog posts only.
    if (c.kind !== "blog" || !isAboutProject(c)) continue;
    for (const d of findDates(c.excerpt, c.publishedAt)) {
      if (!inWindow(d.date, "day", from, to)) continue;
      const sentence = sentenceAt(c.excerpt, d.at);
      if (SKIP.test(sentence)) continue;
      const kind = KIND_WORDS.find(([re]) => re.test(sentence))?.[1];
      if (!kind) continue;
      const key = `${c.slug}|${d.date}`;
      if (seen.has(key)) continue; // candidates are newest first, so the newest mention wins
      seen.add(key);
      items.push({
        slug: c.slug,
        coingeckoId: c.coingeckoId,
        ticker: c.ticker,
        projectName: c.projectName,
        title: c.title,
        description: clip(sentence, 260),
        date: d.date,
        precision: "day",
        certainty: (ESTIMATED.test(sentence) ? "estimated" : "confirmed") as EventCertainty,
        kind,
        sourceLabel: "Official blog",
        sourceUrl: c.url,
        sourceDate: c.publishedAt,
      });
    }
  }
  return items;
}

// ---------- Helpers ----------

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function inWindow(date: string, precision: "day" | "month", from: Date, to: Date): boolean {
  if (precision === "month") {
    const month = date.slice(0, 7);
    return month >= iso(from).slice(0, 7) && month <= iso(to).slice(0, 7);
  }
  return date >= iso(from) && date <= iso(to);
}

function clip(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, max).replace(/\s+\S*$/, "") + "…";
}
