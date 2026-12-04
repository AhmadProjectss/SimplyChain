import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { MarketStats } from "@/components/MarketStats";
import { getMarkets } from "@/lib/market/coingecko";
import { coingeckoIdForSlug, projectBySlug } from "@/lib/projects";

const PROFILE_SECTIONS = [
  "Overview",
  "Real-world adoption",
  "Revenue",
  "Tokenomics",
  "Development",
  "Institutional adoption",
  "Decentralization",
  "Risks",
  "Latest developments",
];

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <Link href="/" className="back">
          ← Home
        </Link>
        <Suspense fallback={<div className="skeleton" style={{ height: 120 }} />}>
          {params.then(({ slug }) => (
            <ProjectBody slug={slug} />
          ))}
        </Suspense>
      </main>
    </>
  );
}

async function ProjectBody({ slug }: { slug: string }) {
  const curated = projectBySlug(slug);
  const markets = await getMarkets([coingeckoIdForSlug(slug)]);
  const m = markets?.[0];
  // Provider answered but doesn't know this id → real 404. Provider down → still show what we know.
  if (markets && !m) notFound();
  if (!m && !curated) notFound();

  const name = m?.name ?? curated!.name;
  const ticker = m?.symbol ?? curated!.ticker;

  return (
    <>
      <div className="page-head">
        <CoinLogo src={m?.image} ticker={ticker} size={48} />
        <div>
          <h1>{name}</h1>
          <p className="sub">
            {ticker}
            {curated && ` · ${curated.category}`}
          </p>
        </div>
      </div>
      {m ? (
        <MarketStats m={m} />
      ) : (
        <p className="empty-note">Market data is temporarily unavailable. Please try again in a few minutes.</p>
      )}
      <section className="coming">
        <h2 className="col-title">Research profile: coming soon</h2>
        <ul>
          {PROFILE_SECTIONS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
