"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CoinLogo } from "./CoinLogo";
import { formatCompactUsd, formatPct, formatUsd } from "@/lib/format";
import type { DirectoryRow } from "@/lib/coins/directory";

const ALL = "All";

/** The directory table with a name filter and category chips. All rows arrive at once (70), so filtering is local. */
export function ProjectDirectory({ rows }: { rows: DirectoryRow[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  // Categories by how many coins they have. Chips only help once most coins have one
  // (the weekly data job fills them in; until it has run, only the reviewed projects do).
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) if (r.category) counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
    const known = [...counts.values()].reduce((a, b) => a + b, 0);
    if (known < rows.length / 2) return [];
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c]) => c);
  }, [rows]);

  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (category === ALL || r.category === category) &&
      (!q || r.name.toLowerCase().includes(q) || r.ticker.toLowerCase().includes(q)),
  );
  const hasMarket = rows.some((r) => r.priceUsd != null);

  return (
    <>
      <div className="dir-controls">
        <label className="dir-filter">
          <span className="sr-only">Filter by name or ticker</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or ticker"
            autoComplete="off"
          />
        </label>
        {categories.length > 1 && (
          <div className="chips" role="group" aria-label="Category">
            {[ALL, ...categories].map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="dir-count" aria-live="polite">
        {shown.length === rows.length ? `${rows.length} projects` : `${shown.length} of ${rows.length} projects`}
      </p>

      {shown.length === 0 ? (
        <p className="empty-note dir-empty">
          No project matches. We cover the {rows.length} largest coins; search on the homepage finds the others.
        </p>
      ) : (
        <table className="dir-table">
          <thead>
            <tr>
              <th scope="col" className="dir-rank">
                #
              </th>
              <th scope="col">Project</th>
              <th scope="col" className="dir-cat">
                Category
              </th>
              {hasMarket && (
                <>
                  <th scope="col" className="num">
                    Price
                  </th>
                  <th scope="col" className="num dir-change">
                    24h
                  </th>
                  <th scope="col" className="num">
                    Market cap
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.coingeckoId}>
                <td className="dir-rank">{r.rank}</td>
                <th scope="row">
                  <Link href={`/projects/${r.slug}`} className="dir-project">
                    <CoinLogo src={r.image} ticker={r.ticker} size={24} />
                    <span className="dir-name">
                      <b>{r.name}</b>
                      <span className="dir-ticker">{r.ticker}</span>
                    </span>
                    {r.reviewed && (
                      <span className="reviewed-tag" title="Plain-language summary written by SimplyChain">
                        Reviewed
                      </span>
                    )}
                  </Link>
                </th>
                <td className="dir-cat">{r.category ?? <span className="muted">—</span>}</td>
                {hasMarket && (
                  <>
                    <td className="num">{formatUsd(r.priceUsd)}</td>
                    <td className={`num dir-change ${changeClass(r.change24hPct)}`}>{formatPct(r.change24hPct)}</td>
                    <td className="num">{formatCompactUsd(r.marketCapUsd)}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function changeClass(pct: number | null): string {
  if (pct == null || Math.abs(pct) < 0.05) return "";
  return pct > 0 ? "up" : "down";
}
