import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SearchBox } from "@/components/SearchBox";
import { CoinLogo } from "@/components/CoinLogo";
import { Highlights, HighlightsSkeleton } from "@/components/Highlights";
import { Latest, LatestSkeleton } from "@/components/Latest";
import { COVERAGE_SIZE } from "@/lib/coins";
import { getMarkets } from "@/lib/market/coingecko";
import { FEATURED, POPULAR_COMPARISONS, projectBySlug, tickerForSlug, type Project } from "@/lib/projects";
import { formatPct, formatUsd } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/market/types";

const homeSlugs = [...new Set([...FEATURED, ...POPULAR_COMPARISONS.flat()])];
const homeProjects = homeSlugs.map((s) => projectBySlug(s)).filter((p): p is Project => !!p);

async function loadHomeMarkets(): Promise<Map<string, MarketSnapshot>> {
  const markets = await getMarkets(homeProjects.map((p) => p.coingeckoId));
  return new Map((markets ?? []).map((m) => [m.id, m]));
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <h1>Crypto, made simple.</h1>
          <SearchBox />
        </section>

        <Suspense fallback={<HighlightsSkeleton />}>
          <Highlights />
        </Suspense>

        <section className="home-row">
          <div>
            <h2 className="col-title">Featured</h2>
            <Suspense fallback={<Skeletons />}>
              <Featured />
            </Suspense>
            <Link href="/projects" className="col-more">
              All {COVERAGE_SIZE} projects →
            </Link>
          </div>
          <div>
            <h2 className="col-title">Latest</h2>
            <Suspense fallback={<LatestSkeleton />}>
              <Latest />
            </Suspense>
          </div>
          <div>
            <h2 className="col-title">Compare</h2>
            {POPULAR_COMPARISONS.map(([a, b]) => {
              return (
                <Link key={`${a}-${b}`} href={`/compare/${a}-vs-${b}`} className="list-item">
                  <span>
                    <b>{tickerForSlug(a)}</b> vs <b>{tickerForSlug(b)}</b>
                  </span>
                  <span aria-hidden>→</span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}

async function Featured() {
  const markets = await loadHomeMarkets();
  return FEATURED.map((slug) => {
    const p = projectBySlug(slug)!;
    const m = markets.get(p.coingeckoId);
    return (
      <Link key={slug} href={`/projects/${slug}`} className="list-item">
        <CoinLogo src={m?.image} ticker={p.ticker} size={24} />
        <b>{p.name}</b>
        <span className="meta">
          {m ? (
            <>
              {formatUsd(m.priceUsd)}
              <br />
              {formatPct(m.change24hPct)} 24h
            </>
          ) : (
            p.category
          )}
        </span>
      </Link>
    );
  });
}

function Skeletons() {
  return FEATURED.map((s) => <div key={s} className="skeleton" />);
}
