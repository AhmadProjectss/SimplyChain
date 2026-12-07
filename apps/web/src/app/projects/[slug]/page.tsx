import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { MarketStats } from "@/components/MarketStats";
import { CategoryCard, ScoreRow } from "@/components/Score";
import { getMarkets, getSupply } from "@/lib/market/coingecko";
import { getFees, getTvl } from "@/lib/data/defillama";
import { getRepoActivity } from "@/lib/data/github";
import { buildScorecard } from "@/lib/scoring";
import { getProject, isCovered, COVERAGE_SIZE } from "@/lib/coins";
import {
  POPULAR_COMPARISONS,
  coingeckoIdForSlug,
  projectByCoingeckoId,
  projectBySlug,
  tickerForSlug,
  type Project,
} from "@/lib/projects";

const METHODOLOGY_URL = "https://github.com/AhmadProjectss/SimplyChain/blob/main/docs/03-scorecard.md";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (p) return { title: `${p.name} (${p.ticker}), explained`, description: p.summary };
  const m = (await getMarkets([coingeckoIdForSlug(slug)]))?.[0];
  return { title: m ? `${m.name} (${m.symbol}), explained` : "Project" };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <Link href="/" className="back">
          ← Home
        </Link>
        <Suspense fallback={<ProfileSkeleton />}>
          {params.then(({ slug }) => (
            <ProjectBody slug={slug} />
          ))}
        </Suspense>
      </main>
    </>
  );
}

async function ProjectBody({ slug }: { slug: string }) {
  const id = coingeckoIdForSlug(slug);
  const reviewed = projectBySlug(slug) ?? projectByCoingeckoId(id);
  const [markets, covered] = await Promise.all([getMarkets([id]), isCovered(id)]);
  const m = markets?.[0];
  // Provider answered but doesn't know this id → real 404. Provider down → still show what we know.
  if (markets && !m) notFound();
  if (!markets && !reviewed)
    return (
      <section className="coming">
        <h1>Temporarily unavailable</h1>
        <p className="empty-note">Our market data provider isn’t answering right now. Please try again in a few minutes.</p>
      </section>
    );

  // If the coverage list is unavailable right now, keep showing projects we reviewed by hand.
  const inScope = covered ?? !!reviewed;
  const project = inScope ? await getProject(id) : null;
  const name = m?.name ?? project?.name ?? reviewed!.name;
  const ticker = m?.symbol ?? project?.ticker ?? reviewed!.ticker;

  return (
    <>
      <div className="page-head">
        <CoinLogo src={m?.image} ticker={ticker} size={48} />
        <div>
          <h1>{name}</h1>
          <p className="sub">
            {ticker}
            {project && ` · ${project.category}`}
          </p>
        </div>
      </div>

      {project?.summary && (
        <section className="explainer" aria-label="What it is">
          <p className="lead">{project.summary}</p>
          {project.tokenUse && (
            <p className="token-use">
              <b>What the token is for:</b> {project.tokenUse}
            </p>
          )}
          {project.summarySource === "coingecko" && <p className="summary-source">Description from CoinGecko.</p>}
        </section>
      )}

      {m ? (
        <MarketStats m={m} />
      ) : (
        <p className="empty-note">Market data is temporarily unavailable. Please try again in a few minutes.</p>
      )}

      {project ? (
        <Suspense fallback={<ScoresSkeleton />}>
          <Scores project={project} />
        </Suspense>
      ) : (
        <section className="coming">
          <h2 className="col-title">Not covered</h2>
          <p className="empty-note">
            SimplyChain covers the {COVERAGE_SIZE} largest coins by market cap, stablecoins excluded. {name} isn’t one
            of them right now, so there’s no scorecard. Market data above comes straight from CoinGecko.
          </p>
        </section>
      )}
    </>
  );
}

async function Scores({ project }: { project: Project }) {
  const [supply, fees, tvl, activity] = await Promise.all([
    getSupply(project.coingeckoId),
    getFees(project.defillamaFees),
    getTvl(project.defillamaChain),
    getRepoActivity(project.github),
  ]);
  const card = buildScorecard({ project, supply, fees, tvl, activity });
  const pair = POPULAR_COMPARISONS.find(([a, b]) => a === project.slug || b === project.slug);

  return (
    <>
      <section className="scorecard" aria-labelledby="scorecard-title">
        <div className="scorecard-head">
          <h2 id="scorecard-title" className="col-title">
            Scorecard
          </h2>
          <span className="early-tag" title="Fixed draft thresholds until we cover enough projects to compare peers">
            Early · draft method
          </span>
        </div>
        <ScoreRow categories={card.categories} />
        <p className="profile-line">{card.profileLine}</p>
        <p className="fine-print">
          Scores describe fundamentals, not price. They are not financial advice. Each is 0–10 from public data;
          missing data is shown as “Not scored”, never as 0.{" "}
          <a href={METHODOLOGY_URL} target="_blank" rel="noreferrer">
            How scores work
          </a>
        </p>
      </section>

      <div className="cat-list">
        {card.categories.map((c) => (
          <CategoryCard key={c.key} c={c} />
        ))}
      </div>

      <section className="cat-card" aria-labelledby="watch-title">
        <h2 id="watch-title">Things to watch</h2>
        <p className="cat-question">Weak points the data shows</p>
        {card.watchPoints.length ? (
          <ul className="watch-list">
            {card.watchPoints.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        ) : (
          <p className="cat-summary">Nothing stands out in the data we collect so far.</p>
        )}
        <p className="cat-missing">
          Not reviewed yet: competition, regulation, security history and governance disputes.
        </p>
      </section>

      <section className="cat-card" aria-labelledby="latest-title">
        <h2 id="latest-title">Latest developments</h2>
        <p className="cat-summary">
          Sourced updates are on the way. Each one will show its source, its date and how far it has really progressed.
        </p>
      </section>

      {pair && (
        <p className="compare-cta">
          <Link href={`/compare/${pair[0]}-vs-${pair[1]}`}>
            Compare {tickerForSlug(pair[0])} vs {tickerForSlug(pair[1])} →
          </Link>
        </p>
      )}
    </>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <div className="skeleton" style={{ height: 56, width: 240 }} />
      <div className="skeleton" style={{ height: 80 }} />
      <ScoresSkeleton />
    </>
  );
}

function ScoresSkeleton() {
  return (
    <div style={{ marginTop: 40 }}>
      <div className="skeleton" style={{ height: 96 }} />
      <div className="skeleton" style={{ height: 160 }} />
      <div className="skeleton" style={{ height: 160 }} />
    </div>
  );
}
