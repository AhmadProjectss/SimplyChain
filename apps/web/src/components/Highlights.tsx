import Link from "next/link";
import { CoinLogo } from "@/components/CoinLogo";
import { getMarkets } from "@/lib/market/coingecko";
import { getWeeklyHighlights, type HighlightStatus } from "@/lib/news";
import { projectBySlug } from "@/lib/projects";

const STATUS_LABEL: Record<HighlightStatus, string> = {
  launched: "Live",
  "in progress": "Rolling out",
  announced: "Announced",
};

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "This week" on the homepage: 3 good-news items from official sources, refreshed weekly. */
export async function Highlights() {
  const highlights = await getWeeklyHighlights();
  if (!highlights || highlights.items.length === 0) return null;

  const ids = highlights.items.map((h) => projectBySlug(h.slug)?.coingeckoId).filter((x): x is string => !!x);
  const markets = new Map(((await getMarkets(ids)) ?? []).map((m) => [m.id, m]));

  return (
    <section className="highlights" aria-labelledby="highlights-title">
      <h2 id="highlights-title" className="col-title">
        This week
      </h2>
      <div className="highlight-list">
        {highlights.items.map((h) => {
          const p = projectBySlug(h.slug);
          return (
            <article key={h.slug} className="highlight">
              <header>
                <Link href={`/projects/${h.slug}`} className="highlight-project">
                  <CoinLogo src={p ? markets.get(p.coingeckoId)?.image : null} ticker={p?.ticker ?? h.projectName} size={22} />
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
      </div>
      <p className="highlight-note">
        {highlights.method === "ai"
          ? "Picked and summarised by AI from official blogs and code releases. Good news only: each project’s page shows the risks too."
          : "Picked automatically from official blogs and code releases. Good news only: each project’s page shows the risks too."}
      </p>
    </section>
  );
}

export function HighlightsSkeleton() {
  return (
    <section className="highlights" aria-hidden>
      <div className="col-title">This week</div>
      <div className="highlight-list">
        {[0, 1, 2].map((i) => (
          <div key={i} className="highlight highlight-skeleton" />
        ))}
      </div>
    </section>
  );
}
