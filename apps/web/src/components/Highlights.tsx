import Link from "next/link";
import { CoinLogo } from "@/components/CoinLogo";
import { getMarkets } from "@/lib/market/coingecko";
import { COVERAGE_SIZE } from "@/lib/coins";
import { HighlightSlider } from "@/components/HighlightSlider";
import { getWeeklyHighlights, type HighlightStatus } from "@/lib/news";

const STATUS_LABEL: Record<HighlightStatus, string> = {
  launched: "Live",
  "in progress": "Rolling out",
  announced: "Announced",
};

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "This week" on the homepage: up to 10 good-news items from official sources, refreshed weekly, in a slider. */
export async function Highlights() {
  const highlights = await getWeeklyHighlights();
  if (!highlights || highlights.items.length === 0) return null;

  const ids = highlights.items.map((h) => h.coingeckoId);
  const markets = new Map(((await getMarkets(ids)) ?? []).map((m) => [m.id, m]));

  return (
    <section className="highlights" aria-labelledby="highlights-title">
      <LeadTitle />
      <HighlightSlider>
        {highlights.items.map((h) => {
          return (
            <article key={h.slug} className="highlight">
              <header>
                <Link href={`/projects/${h.slug}`} className="highlight-project">
                  <CoinLogo src={markets.get(h.coingeckoId)?.image} ticker={h.ticker} size={22} />
                  <b>{h.projectName}</b>
                </Link>
                <span className={`status status-${h.status.replace(" ", "-")}`}>{STATUS_LABEL[h.status]}</span>
              </header>
              <p>{h.summary}</p>
              <a href={h.sourceUrl} target="_blank" rel="noopener noreferrer" className="highlight-source">
                {h.sourceKind === "blog" ? "Official blog" : "GitHub release"} · {shortDate.format(new Date(h.publishedAt))} ↗
              </a>
            </article>
          );
        })}
      </HighlightSlider>
      <p className="highlight-note">
        {highlights.method === "ai"
          ? "Picked and summarised by AI from official blogs and code releases. Good news only: each project’s page shows the risks too."
          : "Picked automatically from official blogs and code releases. Good news only: each project’s page shows the risks too."}
      </p>
    </section>
  );
}

function LeadTitle() {
  return (
    <div className="lead-title">
      <h1 id="highlights-title">This week in crypto</h1>
      <p>What changed across the top {COVERAGE_SIZE} projects, from their official sources.</p>
    </div>
  );
}

export function HighlightsSkeleton() {
  return (
    <section className="highlights" aria-hidden>
      <LeadTitle />
      <div className="highlight-list">
        {[0, 1, 2].map((i) => (
          <div key={i} className="highlight highlight-skeleton" />
        ))}
      </div>
    </section>
  );
}
