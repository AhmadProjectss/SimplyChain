import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { CoinLogo } from "@/components/CoinLogo";
import { getMarkets } from "@/lib/market/coingecko";
import { coingeckoIdForSlug } from "@/lib/projects";
import { formatCompact, formatCompactUsd, formatPct, formatUsd } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/market/types";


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
        <Link href="/" className="back">
          ← Home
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
      <section className="coming">
        <h2 className="col-title">Fundamentals comparison: coming soon</h2>
        <ul>
          {["Adoption", "Revenue", "Tokenomics", "Decentralization", "Strengths & weaknesses"].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
