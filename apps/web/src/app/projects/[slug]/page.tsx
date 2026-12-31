import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { MarketStats } from "@/components/MarketStats";
import { CategoryCard, NotScoredCard, ScoreRow } from "@/components/Score";
import { ScrollIntoView } from "@/components/ScrollIntoView";
import { VisualExplainer } from "@/components/VisualExplainer";
import { ProjectUpdates, ProjectUpdatesSkeleton } from "@/components/ProjectUpdates";
import { ProjectPartnerships, ProjectPartnershipsSkeleton } from "@/components/ProjectPartnerships";
import { getMarkets } from "@/lib/market/coingecko";
import { loadScorecard } from "@/lib/scoring/load";
import { explainerFor } from "@/lib/explainers";
import { lessonBySlug } from "@/lib/learn/lessons";
import { getProject, isCovered, COVERAGE_SIZE } from "@/lib/coins";
import {
  POPULAR_COMPARISONS,
  coingeckoIdForSlug,
  projectByCoingeckoId,
  projectBySlug,
  tickerForSlug,
  type Project,
} from "@/lib/projects";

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
  const explainer = explainerFor(id);
  const lessons = (explainer?.lessons ?? []).flatMap((s) => lessonBySlug(s) ?? []);
  const name = m?.name ?? project?.name ?? reviewed!.name;
  const ticker = m?.symbol ?? project?.ticker ?? reviewed!.ticker;

  const intro = (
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
    </>
  );

  return (
    <>
      {explainer ? (
        <ScrollIntoView key={slug} className="project-intro">
          {intro}
          <VisualExplainer explainer={explainer} title={`How ${name} works`} />
        </ScrollIntoView>
      ) : (
        intro
      )}

      {lessons.length > 0 && (
        <p className="learn-hint">
          New to crypto? Start with{" "}
          {lessons.map((l, i) => (
            <span key={l.slug}>
              {i > 0 && " · "}
              <Link href={`/learn/${l.slug}`}>{l.title}</Link>
            </span>
          ))}
        </p>
      )}

      {m ? (
        <MarketStats m={m} />
      ) : (
        <p className="empty-note">Market data is temporarily unavailable. Please try again in a few minutes.</p>
      )}

      {project ? (
        <>
          <Suspense fallback={<div className="skeleton" style={{ height: 180, marginTop: 40 }} />}>
            <Scores project={project} />
          </Suspense>
          {/* Its own section: it needs none of the score's data, so it must not wait for it. */}
          <section className="partners-panel" id="partnerships" aria-labelledby="partnerships-title">
            <Suspense fallback={<ProjectPartnershipsSkeleton name={project.name} />}>
              <ProjectPartnerships project={project} />
            </Suspense>
          </section>
          <Suspense fallback={<ScoresSkeleton />}>
            <ScoreDetails project={project} />
          </Suspense>
        </>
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

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

async function Scores({ project }: { project: Project }) {
  const card = await loadScorecard(project);
  const scored = card.categories.filter((c) => c.score != null).length;

  return (
    <section className="scorecard" aria-labelledby="scorecard-title">
      <div className="scorecard-head">
        <h2 id="scorecard-title" className="col-title">
          Scorecard
        </h2>
        <span className="early-tag" title="Fixed draft thresholds until we cover enough projects to compare peers">
          {scored} of {card.categories.length} scored · draft method
        </span>
      </div>
      <ScoreRow categories={card.categories} />
      <p className="profile-line">{card.profileLine}</p>
      <p className="fine-print">
        Scores describe fundamentals, not price. They are not financial advice. Each is 0–10 from public data;
        missing data is shown as “No data yet”, never as 0.{" "}
        {card.collectedAt && <>Data updated {day.format(new Date(card.collectedAt))}. </>}
        <Link href="/methodology#scorecard">How scores work</Link>
      </p>
    </section>
  );
}

/** Each category in detail, then what to watch and the latest posts. */
async function ScoreDetails({ project }: { project: Project }) {
  const card = await loadScorecard(project);
  // Categories with no measurements at all go into one "No data yet" card at the end.
  const detailed = card.categories.filter((c) => c.score != null || c.metrics.length > 0);
  const pending = card.categories.filter((c) => c.score == null && c.metrics.length === 0);
  const pair = POPULAR_COMPARISONS.find(([a, b]) => a === project.slug || b === project.slug);

  return (
    <>
      <div className="cat-list">
        {detailed.map((c) => (
          <CategoryCard key={c.key} c={c} />
        ))}
        <NotScoredCard categories={pending} />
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
        <p className="cat-question">Newest posts and releases from {project.name}’s official sources</p>
        <Suspense fallback={<ProjectUpdatesSkeleton />}>
          <ProjectUpdates project={project} />
        </Suspense>
      </section>

      <p className="compare-cta">
        {pair ? (
          <Link href={`/compare/${pair[0]}-vs-${pair[1]}`}>
            Compare {tickerForSlug(pair[0])} vs {tickerForSlug(pair[1])} →
          </Link>
        ) : (
          <Link href={`/compare?a=${project.slug}`}>Compare {project.ticker} with another project →</Link>
        )}
      </p>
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
