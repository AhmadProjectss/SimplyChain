import Link from "next/link";
import { ScoreBadge } from "@/components/Score";
import { getProject, isCovered } from "@/lib/coins";
import { loadScorecard } from "@/lib/scoring/load";
import type { Scorecard } from "@/lib/scoring";

type Side = { coingeckoId: string; slug: string; name: string };

/** Both projects' scorecards, category by category, for a comparison page. */
export async function CompareScores({ a, b }: { a: Side; b: Side }) {
  const [cardA, cardB] = await Promise.all([scorecardFor(a), scorecardFor(b)]);
  if (!cardA && !cardB) {
    return (
      <p className="empty-note">
        Neither project is among the coins we cover, so there are no scorecards to compare. Market data above comes
        straight from CoinGecko.
      </p>
    );
  }
  const categories = (cardA ?? cardB)!.categories.map((c) => c.key);

  return (
    <>
      <table className="compare-table compare-scores">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Category</span>
            </th>
            <th scope="col">{a.name}</th>
            <th scope="col">{b.name}</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((key) => {
            const ca = cardA?.categories.find((c) => c.key === key);
            const cb = cardB?.categories.find((c) => c.key === key);
            const head = (ca ?? cb)!;
            return (
              <tr key={key}>
                <th scope="row">
                  <span className="compare-cat">{head.title}</span>
                  <span className="compare-q">{head.question}</span>
                </th>
                {[ca, cb].map((c, i) => (
                  <td key={i}>
                    {c ? (
                      <>
                        <ScoreBadge score={c.score} band={c.band} />
                        <p className="compare-summary">{c.summary || c.missing}</p>
                      </>
                    ) : (
                      <span className="compare-summary">Not covered</span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          <tr>
            <th scope="row">
              <span className="compare-cat">Things to watch</span>
              <span className="compare-q">Weak points the data shows</span>
            </th>
            {[cardA, cardB].map((card, i) => (
              <td key={i}>
                {!card ? (
                  <span className="compare-summary">Not covered</span>
                ) : card.watchPoints.length ? (
                  <ul className="compare-watch">
                    {card.watchPoints.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="compare-summary">Nothing stands out in the data we collect so far.</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="fine-print">
        Scores describe fundamentals, not price, and are not financial advice. Missing data is shown as “No data yet”,
        never as 0. <Link href="/methodology#scorecard">How scores work</Link>
      </p>
      <p className="compare-cta compare-profiles">
        {[a, b].map((s) => (
          <Link key={s.slug} href={`/projects/${s.slug}`}>
            Full {s.name} profile →
          </Link>
        ))}
      </p>
    </>
  );
}

async function scorecardFor(side: Side): Promise<Scorecard | null> {
  const covered = await isCovered(side.coingeckoId);
  if (covered === false) return null;
  const project = await getProject(side.coingeckoId);
  return project ? loadScorecard(project) : null;
}

export function CompareScoresSkeleton() {
  return (
    <div style={{ marginTop: 16 }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton" style={{ height: 72 }} />
      ))}
    </div>
  );
}
