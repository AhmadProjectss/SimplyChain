import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SearchBox } from "@/components/SearchBox";
import { CoinLogo } from "@/components/CoinLogo";
import { Highlights, HighlightsSkeleton } from "@/components/Highlights";
import { getMarkets } from "@/lib/market/coingecko";
import { FEATURED, POPULAR_COMPARISONS, QUICK_CHIPS, projectBySlug, type Project } from "@/lib/projects";
import { formatPct, formatUsd } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/market/types";

const homeSlugs = [...new Set([...QUICK_CHIPS, ...FEATURED, ...POPULAR_COMPARISONS.flat()])];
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
          <Suspense fallback={<Chips markets={new Map()} />}>
            <ChipsWithLogos />
          </Suspense>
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
          </div>
          <div>
            <h2 className="col-title">Latest</h2>
            <p className="empty-note">
              Sourced research updates are on the way. Each one will show its source, its date and how far it has
              really progressed.
            </p>
          </div>
          <div>
            <h2 className="col-title">Compare</h2>
            {POPULAR_COMPARISONS.map(([a, b]) => {
              const pa = projectBySlug(a)!;
              const pb = projectBySlug(b)!;
              return (
                <Link key={`${a}-${b}`} href={`/compare/${a}-vs-${b}`} className="list-item">
                  <span>
                    <b>{pa.ticker}</b> vs <b>{pb.ticker}</b>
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

async function ChipsWithLogos() {
  return <Chips markets={await loadHomeMarkets()} />;
}

function Chips({ markets }: { markets: Map<string, MarketSnapshot> }) {
  return (
    <nav className="chips" aria-label="Popular projects">
      {QUICK_CHIPS.map((slug) => {
        const p = projectBySlug(slug)!;
        return (
          <Link key={slug} href={`/projects/${slug}`} className="chip">
            <CoinLogo src={markets.get(p.coingeckoId)?.image} ticker={p.ticker} size={22} />
            {p.ticker}
          </Link>
        );
      })}
    </nav>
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
