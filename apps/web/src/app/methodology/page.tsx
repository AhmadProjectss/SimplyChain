import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { COVERAGE_SIZE } from "@/lib/coins";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How SimplyChain picks its news and scores crypto projects: sources, rules and what we don't do.",
};

const FULL_METHOD_URL = "https://github.com/AhmadProjectss/SimplyChain/blob/main/docs/03-scorecard.md";

const CATEGORIES: [string, string, string][] = [
  ["Adoption", "Is it actually used?", "Daily transactions, money held in its apps, stablecoins on the network and trading on its exchanges."],
  ["Revenue", "Does usage produce fees or revenue?", "Fees users pay, what the protocol keeps, and whether that covers the new tokens it creates."],
  ["Tokenomics", "Is the token design healthy, and is the token needed?", "How fast supply grows, how much isn’t circulating yet, and what the token is for."],
  ["Development", "Is it being actively built?", "People committing code each week, code changes, releases and contributors on GitHub."],
];

const BANDS: [string, string, string][] = [
  ["8–10", "Strong", "band-strong"],
  ["5–7", "Moderate", "band-moderate"],
  ["2–4", "Weak", "band-weak"],
  ["0–1", "Very weak", "band-veryweak"],
  ["", "No data yet", "band-none"],
];

const SOURCES: [string, string, string][] = [
  ["CoinGecko", "https://www.coingecko.com", "Prices, market cap, supply and the list of covered coins"],
  ["DeFiLlama", "https://defillama.com", "Fees, revenue, value locked in apps, stablecoins and exchange trading"],
  ["Blockchair", "https://blockchair.com", "Daily transactions, counted on the chain itself"],
  ["GitHub", "https://github.com", "Code activity and software releases"],
  ["Official blogs", "", "Each project’s own blog, for news, upcoming dates and partnerships"],
];

export default function MethodologyPage() {
  return (
    <>
      <SiteHeader />
      <main className="page prose-page">
        <div className="page-head">
          <div>
            <h1>Methodology</h1>
            <p className="sub">How SimplyChain picks its news and scores projects.</p>
          </div>
        </div>

        <section aria-labelledby="rules-title">
          <h2 id="rules-title">The ground rules</h2>
          <ul className="rule-list">
            <li>
              <b>Information only.</b> Nothing here is financial advice or a price prediction.
            </li>
            <li>
              <b>Official and public sources.</b> Every number and every news item links to where it came from.
            </li>
            <li>
              <b>Missing data is never a zero.</b> If we can’t measure something, it says “No data yet”.
            </li>
            <li>
              <b>No overall score.</b> Five separate scores, because a project can be strong in one and weak in another.
            </li>
          </ul>
        </section>

        <section id="coverage" aria-labelledby="coverage-title">
          <h2 id="coverage-title">Which projects</h2>
          <p>
            The {COVERAGE_SIZE} largest coins by market cap, refreshed with the market data. Stablecoins are left out:
            they track a currency, so there’s no project to research.
          </p>
          <p>
            Prices are at most a few minutes old. The data behind the scores is collected once a day, and each project
            page shows its date.
          </p>
        </section>

        <section id="scorecard" aria-labelledby="scorecard-title">
          <h2 id="scorecard-title">The scorecard</h2>
          <p>Each project gets four scores from 0 to 10, built from measured data, each with a plain-language summary.</p>
          <table className="compare-table method-table">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">The question</th>
                <th scope="col">What we measure</th>
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map(([name, q, what]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{q}</td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>How a score is made</h3>
          <p>
            Each measurement gets 0–10 points against fixed thresholds, and the category score is their weighted average,
            rounded. A category needs data for at least half of its weight, otherwise it isn’t scored. Every project page
            shows the measurements, points and weights under “How this is scored”.
          </p>
          <ul className="band-list">
            {BANDS.map(([range, label, cls]) => (
              <li key={label}>
                <span className={`score-badge ${cls}`}>
                  {range && <b>{range}</b>}
                  <span>{label}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="fine-print">
            The thresholds are an early draft, to be tuned as we collect more data. The full method, with every metric
            and weight, is in the <a href={FULL_METHOD_URL} target="_blank" rel="noreferrer">technical document ↗</a>.
          </p>
        </section>

        <section id="news" aria-labelledby="news-title">
          <h2 id="news-title">This week and Upcoming</h2>
          <p>
            Once a week, an automatic job reads every covered project’s official blog and GitHub releases from the last
            two weeks.
          </p>
          <ul className="rule-list">
            <li>
              <b>This week</b> shows the most important good news, one item per project. AI picks the items and
              summarises each one in plain words from the source alone; if AI is unavailable, a keyword filter picks them
              and the post’s own words are shown. Each project’s page shows the weak points too.
            </li>
            <li>
              <b>Upcoming</b> lists dated events in the next two months: upgrades, votes, launches, unlocks and
              deadlines, positive or negative. Each event must quote the words that state its date, and that quote is
              checked against the source.
            </li>
            <li>
              <b>Partnerships and adoption</b> on each project page list deals with governments, financial institutions and large
              companies that the project announced on its official blog. AI reads the posts; each entry quotes the
              words it comes from, says whether it is only announced, live, or in real use, and links to the post. It
              is a list of facts, not a score: an announcement alone doesn’t mean the partnership is used. Bitcoin has no
              company or official blog, so its entries are checked by hand against government, company and news sources.
            </li>
          </ul>
        </section>

        <section id="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">Where the data comes from</h2>
          <ul className="rule-list">
            {SOURCES.map(([name, url, what]) => (
              <li key={name}>
                <b>{url ? <a href={url} target="_blank" rel="noreferrer">{name}</a> : name}</b>: {what}.
              </li>
            ))}
          </ul>
          <p className="fine-print">
            Something wrong or missing? <Link href="https://github.com/AhmadProjectss/SimplyChain/issues">Tell us on GitHub</Link>.
          </p>
        </section>
      </main>
    </>
  );
}
