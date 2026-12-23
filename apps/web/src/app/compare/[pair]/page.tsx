import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { CompareScores, CompareScoresSkeleton } from "@/components/CompareScores";
import { getMarkets } from "@/lib/market/coingecko";
import { coingeckoIdForSlug, slugForCoingeckoId } from "@/lib/projects";
import { formatCompact, formatCompactUsd, formatPct, formatUsd } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/market/types";

export async function generateMetadata({ params }: PageProps<"/compare/[pair]">): Promise<Metadata> {
  const { pair } = await params;
  const ids = pair.split("-vs-").map(coingeckoIdForSlug);
  const markets = ids.length === 2 ? await getMarkets(ids) : null;
  const names = ids.map((id) => markets?.find((m) => m.id === id)?.symbol);
  return { title: names.every(Boolean) ? `${names[0]} vs ${names[1]}` : "Compare" };
}

const ROWS: [string, (m: MarketSnapshot) => string][] = [
  ["Price", (m) => formatUsd(m.priceUsd)],
  ["24h change", (m) => formatPct(m.change24hPct)],
  ["Market cap", (m) => formatCompactUsd(m.marketCapUsd)],
  ["Circulating supply", (m) => `${formatCompact(m.circulatingSupply)} ${m.symbol}`],
];

export default function ComparePage({ params }: PageProps<"/compare/[pair]">) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <Link href="/compare" className="back">
          ← Compare other projects
        </Link>
        <Suspense fallback={<div className="skeleton" style={{ height: 200 }} />}>
          {params.then(({ pair }) => (
            <CompareBody pair={pair} />
          ))}
        </Suspense>
      </main>
    </>
  );
}

async function CompareBody({ pair }: { pair: string }) {
  const parts = pair.split("-vs-");
  if (parts.length !== 2 || !parts[0] || !parts[1]) notFound();
  const ids = parts.map(coingeckoIdForSlug);
  const markets = await getMarkets(ids);
  if (markets === null) {
    return (
      <p className="empty-note">Market data is temporarily unavailable. Please try again in a few minutes.</p>
    );
  }
  const a = markets.find((m) => m.id === ids[0]);
  const b = markets.find((m) => m.id === ids[1]);
  if (!a || !b) notFound();

  return (
    <>
      <div className="page-head">
        <h1>
          {a.symbol} vs {b.symbol}
        </h1>
      </div>
      <table className="compare-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Metric</span>
            </th>
            {[a, b].map((m) => (
              <th key={m.id} scope="col">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <CoinLogo src={m.image} ticker={m.symbol} size={24} /> {m.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, fmt]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{fmt(a)}</td>
              <td>{fmt(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="source-line">Source: CoinGecko market data.</p>
      <section className="compare-fundamentals" aria-labelledby="fundamentals-title">
        <h2 id="fundamentals-title" className="col-title">
          Scorecards
        </h2>
        <Suspense fallback={<CompareScoresSkeleton />}>
          <CompareScores
            a={{ coingeckoId: a.id, slug: slugForCoingeckoId(a.id), name: a.name }}
            b={{ coingeckoId: b.id, slug: slugForCoingeckoId(b.id), name: b.name }}
          />
        </Suspense>
      </section>
    </>
  );
}
