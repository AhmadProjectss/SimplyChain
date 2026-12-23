import type { Band, CategoryResult } from "@/lib/scoring";

const BAND_CLASS: Record<Band, string> = {
  Strong: "band-strong",
  Moderate: "band-moderate",
  Weak: "band-weak",
  "Very weak": "band-veryweak",
};

/** "7 /10 · Moderate", or "No data yet". Never shows 0, a dash or an empty bar for missing data. */
export function ScoreBadge({ score, band, size = "md" }: { score: number | null; band: Band | null; size?: "md" | "lg" }) {
  if (score == null || band == null) {
    return (
      <span className={`score-badge score-${size} band-none`}>
        <span>No data yet</span>
      </span>
    );
  }
  return (
    <span className={`score-badge score-${size} ${BAND_CLASS[band]}`} aria-label={`${score} out of 10, ${band}`}>
      <b>
        {score}
        <small>/10</small>
      </b>
      <span>{band}</span>
    </span>
  );
}

/** One small tile per category; each jumps to its section. */
export function ScoreRow({ categories }: { categories: CategoryResult[] }) {
  return (
    <ul className="score-row">
      {categories.map((c) => (
        <li key={c.key}>
          <a href={`#${c.key}`}>
            <span className="score-row-title">{c.title}</span>
            {c.score != null && c.band ? (
              <>
                <span className={`score-row-value ${BAND_CLASS[c.band]}`}>
                  {c.score}
                  <small>/10</small>
                </span>
                <span className="score-row-band">{c.band}</span>
                <span className={`score-bar ${BAND_CLASS[c.band]}`} aria-hidden>
                  <i style={{ width: `${Math.max(c.score, 0.5) * 10}%` }} />
                </span>
              </>
            ) : (
              <span className="score-row-nodata">No data yet</span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Categories with no data at all yet, in one compact card instead of several near-empty ones. */
export function NotScoredCard({ categories }: { categories: CategoryResult[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="cat-card cat-pending" aria-labelledby="pending-title">
      <h2 id="pending-title">No data yet</h2>
      <p className="cat-question">Categories we can’t measure from free, public data yet</p>
      <ul className="pending-list">
        {categories.map((c) => (
          <li key={c.key} id={c.key}>
            <b>{c.title}</b>
            <span className="pending-q">{c.question}</span>
            {c.missing && <span className="pending-why">{c.missing}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CategoryCard({ c }: { c: CategoryResult }) {
  return (
    <section className="cat-card" id={c.key} aria-labelledby={`${c.key}-title`}>
      <header className="cat-head">
        <div>
          <h2 id={`${c.key}-title`}>{c.title}</h2>
          <p className="cat-question">{c.question}</p>
        </div>
        <ScoreBadge score={c.score} band={c.band} />
      </header>
      <p className="cat-summary">{c.summary}</p>
      {c.missing && <p className="cat-missing">{c.missing}</p>}
      {c.metrics.length > 0 && (
        <details className="cat-details">
          <summary>How this is scored</summary>
          <table className="metric-table">
            <thead>
              <tr>
                <th scope="col">What we measure</th>
                <th scope="col">Value</th>
                <th scope="col">Points</th>
                <th scope="col">Weight</th>
              </tr>
            </thead>
            <tbody>
              {c.metrics.map((m) => (
                <tr key={m.label}>
                  <th scope="row">
                    {m.label}
                    {m.note && <span className="metric-note">{m.note}</span>}
                  </th>
                  <td>
                    {m.display}
                    {m.source && (
                      <a className="metric-source" href={m.source.url} target="_blank" rel="noreferrer">
                        {m.source.name} ↗
                      </a>
                    )}
                  </td>
                  <td>{m.score ?? "—"}</td>
                  <td>{Math.round(m.weight * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}
