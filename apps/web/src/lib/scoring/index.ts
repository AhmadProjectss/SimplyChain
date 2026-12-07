/**
 * SimplyChain scorecard, v0 (draft).
 *
 * Implements the method in docs/03-scorecard.md:
 *  - each category = weighted metric scores (0–10), rounded to a whole number;
 *  - if less than half of a category's weight has data, it is "Not scored" (never 0);
 *  - labels: 8–10 Strong, 5–7 Moderate, 2–4 Weak, 0–1 Very weak;
 *  - no overall score.
 *
 * Peer groups are still too small (< 8 projects) for percentiles, so every size metric
 * uses the FIXED DRAFT THRESHOLDS below and scores are marked "early". Tune these once
 * real data for 10–20 projects is in (see "Calibration" in the doc).
 */
import type { Project } from "@/lib/projects";
import type { SupplyInfo } from "@/lib/market/coingecko";
import type { FeesInfo, TvlInfo } from "@/lib/data/defillama";
import type { RepoActivity } from "@/lib/data/github";
import { formatCompactUsd } from "@/lib/format";

export type Source = { name: string; url: string };

export type MetricResult = {
  label: string;
  display: string;
  score: number | null; // 0–10, null = no data / not applicable
  weight: number; // share of the category, 0–1
  source?: Source;
  note?: string;
};

export type CategoryKey = "adoption" | "financial" | "tokenomics" | "development" | "institutional" | "decentralization";

export type CategoryResult = {
  key: CategoryKey;
  title: string;
  question: string;
  score: number | null;
  band: Band | null;
  summary: string;
  metrics: MetricResult[];
  /** Why it's not scored yet, when score is null. */
  missing?: string;
};

export type Band = "Strong" | "Moderate" | "Weak" | "Very weak";

export type Scorecard = {
  categories: CategoryResult[];
  profileLine: string;
  watchPoints: string[];
};

export type ScoreInputs = {
  project: Project;
  supply: SupplyInfo | null;
  fees: FeesInfo | null;
  tvl: TvlInfo | null;
  activity: RepoActivity | null;
};

// ---------- helpers ----------

export function bandFor(score: number): Band {
  if (score >= 8) return "Strong";
  if (score >= 5) return "Moderate";
  if (score >= 2) return "Weak";
  return "Very weak";
}

/** Score from descending thresholds: [[minValue, score], ...]; below all → `floor`. */
export function byThresholds(value: number, steps: [number, number][], floor = 0): number {
  for (const [min, score] of steps) if (value >= min) return score;
  return floor;
}

/** Weighted average of metrics with data. Null when < 50% of weight has data. */
export function combine(metrics: MetricResult[]): number | null {
  const scored = metrics.filter((m) => m.score !== null);
  const covered = scored.reduce((a, m) => a + m.weight, 0);
  const total = metrics.reduce((a, m) => a + m.weight, 0);
  if (total === 0 || covered / total < 0.5) return null;
  const raw = scored.reduce((a, m) => a + m.weight * (m.score as number), 0) / covered;
  return Math.max(0, Math.min(10, Math.round(raw)));
}

const pct = (v: number, digits = 1) => `${v > 0 ? "+" : ""}${v.toFixed(digits)}%`;

// ---------- fixed draft thresholds ----------

const USD_SIZE: [number, number][] = [
  [1e9, 10],
  [3e8, 9],
  [1e8, 8],
  [3e7, 7],
  [1e7, 6],
  [3e6, 5],
  [1e6, 4],
  [3e5, 3],
  [1e5, 2],
  [1, 1],
];

const SRC = {
  coingecko: (id: string): Source => ({ name: "CoinGecko", url: `https://www.coingecko.com/en/coins/${id}` }),
};

// ---------- categories ----------

function adoption({ project, tvl }: ScoreInputs): CategoryResult {
  const tvlSource = tvl ? { name: "DeFiLlama", url: tvl.pageUrl } : undefined;
  const metrics: MetricResult[] = [
    { label: "Daily active users", display: "Not collected yet", score: null, weight: 0.35 },
    { label: "Daily transactions", display: "Not collected yet", score: null, weight: 0.25 },
    {
      label: "Value locked in apps (TVL)",
      display: tvl ? formatCompactUsd(tvl.tvlUsd) : project.defillamaChain ? "Unavailable" : "Not applicable",
      score: tvl ? byThresholds(tvl.tvlUsd, [[3e10, 10], [1e10, 9], [3e9, 8], [1e9, 7], [3e8, 6], [1e8, 5], [3e7, 4], [1e7, 3], [1e6, 2], [1, 1]]) : null,
      weight: 0.2,
      source: tvlSource,
    },
    {
      label: "Change in active users, 6 months",
      display: "Not collected yet",
      score: null,
      weight: 0.2,
      note: tvl?.change6mPct != null ? `For reference, value locked changed ${pct(tvl.change6mPct, 0)} in 6 months.` : undefined,
    },
  ];
  return {
    key: "adoption",
    title: "Adoption",
    question: "Is it actually used?",
    score: null,
    band: null,
    summary: tvl
      ? `Apps on ${project.name} hold about ${formatCompactUsd(tvl.tvlUsd)} of value. User and transaction counts are not collected yet.`
      : "We don't collect usage data for this project yet.",
    metrics,
    missing: "Needs daily users and transactions from the network's own data, which we haven't connected yet.",
  };
}

function financial({ project, supply, fees }: ScoreInputs): CategoryResult {
  const src = fees ? { name: "DeFiLlama", url: fees.pageUrl } : undefined;
  const issuanceUsd =
    supply?.newSupply1y != null && supply.priceUsd != null ? Math.max(0, supply.newSupply1y) * supply.priceUsd : null;
  const coverage =
    fees?.revenueAnnualUsd != null && issuanceUsd != null
      ? issuanceUsd === 0
        ? Infinity
        : (fees.revenueAnnualUsd / issuanceUsd) * 100
      : null;

  const metrics: MetricResult[] = [
    {
      label: "Fees paid by users (per year)",
      display: fees ? formatCompactUsd(fees.feesAnnualUsd) : "Unavailable",
      score: fees ? byThresholds(fees.feesAnnualUsd, USD_SIZE) : null,
      weight: 0.4,
      source: src,
      note: fees?.feesNote ?? undefined,
    },
    {
      label: "Protocol revenue (per year)",
      display: fees?.revenueAnnualUsd != null ? formatCompactUsd(fees.revenueAnnualUsd) : "Unavailable",
      score: fees?.revenueAnnualUsd != null ? byThresholds(fees.revenueAnnualUsd, USD_SIZE) : null,
      weight: 0.3,
      source: src,
      note: fees?.revenueNote ?? undefined,
    },
    {
      label: "Revenue vs new tokens created",
      display: coverage == null ? "Unavailable" : coverage === Infinity ? "No new tokens" : `${coverage.toFixed(coverage < 10 ? 1 : 0)}%`,
      score:
        coverage == null ? null : byThresholds(coverage, [[100, 10], [50, 8], [25, 7], [10, 5], [5, 3], [1, 2], [0.0001, 1]]),
      weight: 0.2,
      source: supply ? SRC.coingecko(project.coingeckoId) : undefined,
      note: "Is the network paying for itself, or mostly funded by printing new tokens?",
    },
    {
      label: "Fee trend (last 3 months vs 3 before)",
      display: fees?.feesTrendPct != null ? pct(fees.feesTrendPct, 0) : "Unavailable",
      score: fees?.feesTrendPct != null ? byThresholds(fees.feesTrendPct, [[50, 9], [15, 7], [-15, 5], [-50, 3]], 1) : null,
      weight: 0.1,
      source: src,
    },
  ];
  const score = combine(metrics);

  let summary = "We don't have fee data for this project yet.";
  if (fees) {
    summary = `Users pay about ${formatCompactUsd(fees.feesAnnualUsd)} a year in fees.`;
    if (fees.revenueAnnualUsd === 0) {
      summary += " The protocol keeps none of it as revenue.";
    } else if (coverage != null && coverage !== Infinity) {
      summary += ` Revenue covers about ${coverage.toFixed(coverage < 10 ? 1 : 0)}% of the value of new tokens created, so ${
        coverage >= 100 ? "it pays for itself" : "it is partly funded by new tokens"
      }.`;
    }
  }
  return {
    key: "financial",
    title: "Revenue",
    question: "Does usage produce fees or revenue?",
    score,
    band: score == null ? null : bandFor(score),
    summary,
    metrics,
    missing: score == null ? "Needs fee and revenue data, which isn't available for this project from free sources." : undefined,
  };
}

function tokenomics({ project, supply }: ScoreInputs): CategoryResult {
  const src = supply ? SRC.coingecko(project.coingeckoId) : undefined;
  const cap = supply?.max ?? supply?.total ?? null;
  const notCirculating =
    supply?.circulating != null && cap != null && cap > 0 ? Math.max(0, (1 - supply.circulating / cap) * 100) : null;
  // Only known for projects we've reviewed by hand; otherwise it counts as missing data.
  const utilityScore = project.utility ? { required: 9, partial: 6, governance: 3 }[project.utility] : null;
  const utilityText = project.utility
    ? { required: "Needed to use the network", partial: "Used for some core functions", governance: "Mostly for voting" }[
        project.utility
      ]
    : "Not reviewed yet";

  const metrics: MetricResult[] = [
    {
      label: "Supply growth, last 12 months",
      display: supply?.growth1yPct != null ? pct(supply.growth1yPct) : "Unavailable",
      score:
        supply?.growth1yPct != null
          ? byThresholds(-supply.growth1yPct, [[0, 10], [-1, 9], [-2, 8], [-4, 7], [-7, 5], [-10, 4], [-15, 3], [-25, 2]], 1)
          : null,
      weight: 0.3,
      source: src,
      note: "Circulating supply change: new tokens plus any unlocked ones.",
    },
    { label: "Concentration among top holders", display: "Not collected yet", score: null, weight: 0.25 },
    {
      label: "Supply not yet circulating",
      display: notCirculating != null ? `${notCirculating.toFixed(notCirculating < 10 ? 1 : 0)}%` : "Unavailable",
      score: notCirculating != null ? byThresholds(-notCirculating, [[-5, 9], [-15, 7], [-30, 5], [-50, 3]], 1) : null,
      weight: 0.2,
      source: src,
      note: "Tokens that exist or are planned but aren't on the market yet, which may be released later.",
    },
    { label: "What the token is for", display: utilityText, score: utilityScore, weight: 0.25, note: project.tokenUse },
  ];
  const score = combine(metrics);

  const parts: string[] = [];
  if (supply?.growth1yPct != null) parts.push(
      supply.growth1yPct >= 0
        ? `The circulating supply grew ${supply.growth1yPct.toFixed(1)}% last year.`
        : `The circulating supply shrank ${Math.abs(supply.growth1yPct).toFixed(1)}% last year.`,
    );
  if (notCirculating != null)
    parts.push(
      notCirculating < 1
        ? "Almost all tokens are already circulating."
        : `${notCirculating.toFixed(0)}% of the supply isn't circulating yet.`,
    );
  if (project.utility)
    parts.push(project.utility === "required" ? "You need the token to use the network." : "The token has a real but narrower role.");

  return {
    key: "tokenomics",
    title: "Tokenomics",
    question: "Is the token design healthy, and is the token needed?",
    score,
    band: score == null ? null : bandFor(score),
    summary: parts.join(" "),
    metrics,
    missing: score == null ? "Needs supply data, which is unavailable right now." : undefined,
  };
}

function development({ project, activity }: ScoreInputs): CategoryResult {
  const src = activity ? { name: "GitHub", url: activity.repoUrl } : undefined;
  const metrics: MetricResult[] = [
    {
      label: "People committing code each week",
      display: activity?.weeklyActiveDevs != null ? activity.weeklyActiveDevs.toFixed(0) : "Unavailable",
      score:
        activity?.weeklyActiveDevs != null
          ? byThresholds(activity.weeklyActiveDevs, [[100, 10], [50, 9], [30, 8], [20, 7], [10, 6], [5, 4], [2, 2], [0.5, 1]])
          : null,
      weight: 0.4,
      source: src,
      note: "Average over the last 13 weeks, main repository.",
    },
    {
      label: "Code changes (commits) per month",
      display: activity ? activity.commitsPerMonth.toFixed(0) : "Unavailable",
      score: activity
        ? byThresholds(activity.commitsPerMonth, [[600, 10], [300, 9], [150, 8], [80, 7], [40, 6], [20, 4], [5, 2], [1, 1]])
        : null,
      weight: 0.25,
      source: src,
    },
    {
      label: "Releases in the last 12 months",
      display: activity ? (activity.releases12m > 0 ? String(activity.releases12m) : "None on GitHub") : "Unavailable",
      // 0 GitHub releases often means releases are published elsewhere: treat as missing, not as 0.
      score: activity && activity.releases12m > 0 ? byThresholds(activity.releases12m, [[24, 10], [12, 9], [6, 8], [3, 6], [1, 4]]) : null,
      weight: 0.2,
      source: src,
    },
    {
      label: "Contributors, all time",
      display: activity ? String(activity.contributors) : "Unavailable",
      score: activity ? byThresholds(activity.contributors, [[400, 10], [200, 8], [100, 7], [50, 6], [20, 4], [5, 2]], 1) : null,
      weight: 0.15,
      source: src,
      note: "Includes the core team; outside contributors aren't separated yet.",
    },
  ];
  const score = combine(metrics);
  return {
    key: "development",
    title: "Development",
    question: "Is it being actively built?",
    score,
    band: score == null ? null : bandFor(score),
    summary: project.github ? devSummary(activity) : "No public code repository is listed for this project, so we can't measure its development.",
    metrics,
    missing:
      score == null
        ? project.github
          ? "GitHub data is unavailable right now."
          : "Needs a public code repository. Some projects keep their code private."
        : undefined,
  };
}

function devSummary(activity: RepoActivity | null): string {
  if (!activity) return "Development data is unavailable right now. GitHub may still be preparing it; try again in a minute.";
  const commits = Math.round(activity.commitsPerMonth);
  if (commits < 2) return "There has been almost no code activity in the main repository over the last 3 months.";
  const changes = `around ${commits} code changes a month`;
  const devs = activity.weeklyActiveDevs;
  if (devs == null) return `The main repository gets ${changes}.`;
  if (devs < 1.5) return `About one person commits code in a typical week, making ${changes}.`;
  return `About ${Math.round(devs)} people commit code each week, making ${changes}.`;
}

function institutional(): CategoryResult {
  return {
    key: "institutional",
    title: "Institutional adoption",
    question: "Are real organisations using it?",
    score: null,
    band: null,
    summary: "We haven't reviewed this project's partnerships yet.",
    metrics: [],
    missing:
      "Scored from reviewed partnership claims: announced, integrated, deployed, used, or earning revenue. Announcements alone count for nothing. This review hasn't been done yet.",
  };
}

function decentralization(): CategoryResult {
  return {
    key: "decentralization",
    title: "Decentralization",
    question: "Who controls the network?",
    score: null,
    band: null,
    summary: "We haven't collected node and governance data yet.",
    metrics: [],
    missing:
      "Needs the number of independent node operators, how voting power is spread, and whether anyone can run a node. Not collected yet.",
  };
}

// ---------- scorecard ----------

export function buildScorecard(inputs: ScoreInputs): Scorecard {
  const categories = [
    adoption(inputs),
    financial(inputs),
    tokenomics(inputs),
    development(inputs),
    institutional(),
    decentralization(),
  ];
  return { categories, profileLine: profileLine(categories), watchPoints: watchPoints(inputs) };
}

function profileLine(categories: CategoryResult[]): string {
  const groups: Record<Band, string[]> = { Strong: [], Moderate: [], Weak: [], "Very weak": [] };
  const unscored: string[] = [];
  for (const c of categories) {
    if (c.band) groups[c.band].push(c.title.toLowerCase());
    else unscored.push(c.title.toLowerCase());
  }
  const join = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  const parts = (Object.keys(groups) as Band[])
    .filter((b) => groups[b].length)
    .map((b) => `${b.toLowerCase()} ${join(groups[b])}`);
  let line = parts.length ? `${parts.join("; ")}.` : "Not enough data to score yet.";
  line = line.charAt(0).toUpperCase() + line.slice(1);
  if (unscored.length) line += ` Not scored yet: ${join(unscored)}.`;
  return line;
}

function watchPoints({ project, supply, fees, activity }: ScoreInputs): string[] {
  const out: string[] = [];
  const issuanceUsd =
    supply?.newSupply1y != null && supply.priceUsd != null ? Math.max(0, supply.newSupply1y) * supply.priceUsd : null;

  if (fees?.revenueAnnualUsd != null && issuanceUsd != null && issuanceUsd > 0) {
    const cover = (fees.revenueAnnualUsd / issuanceUsd) * 100;
    if (cover < 25)
      out.push(
        `Revenue covers only about ${cover.toFixed(cover < 10 ? 1 : 0)}% of the new tokens created each year, so holders are being diluted.`,
      );
  }
  if (fees?.revenueAnnualUsd === 0) out.push("The protocol keeps no revenue from its fees.");
  if (supply?.growth1yPct != null && supply.growth1yPct > 5)
    out.push(`The circulating supply grew ${supply.growth1yPct.toFixed(1)}% last year.`);
  const cap = supply?.max ?? supply?.total ?? null;
  if (supply?.circulating != null && cap) {
    const nc = (1 - supply.circulating / cap) * 100;
    if (nc > 15) out.push(`${nc.toFixed(0)}% of the supply isn't circulating yet and could be released later.`);
  }
  if (fees?.feesTrendPct != null && fees.feesTrendPct < -30)
    out.push(`Fees fell ${Math.abs(fees.feesTrendPct).toFixed(0)}% compared with the previous 3 months.`);
  if (activity?.weeklyActiveDevs != null && activity.weeklyActiveDevs < 5) out.push("Only a small number of people are actively writing code.");
  if (project.utility && project.utility !== "required") out.push("The token isn't needed for every use of the network, which can limit demand for it.");
  return out;
}
