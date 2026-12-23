import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ComparePicker, type PickerOption } from "@/components/ComparePicker";
import { getCoverage, COVERAGE_SIZE } from "@/lib/coins";
import { POPULAR_COMPARISONS, PROJECTS, tickerForSlug } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Compare projects",
  description: "Put two crypto projects side by side: market data and their scorecards, in plain language.",
};

export default function ComparePickerPage({ searchParams }: PageProps<"/compare">) {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <div className="page-head">
          <div>
            <h1>Compare projects</h1>
            <p className="sub">
              Pick any two of the {COVERAGE_SIZE} projects we cover to see their market data and scorecards side by side.
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="skeleton" style={{ height: 52 }} />}>
          {searchParams.then(({ a, b }) => (
            <Picker a={typeof a === "string" ? a : undefined} b={typeof b === "string" ? b : undefined} />
          ))}
        </Suspense>

        <section className="compare-popular">
          <h2 className="col-title">Popular comparisons</h2>
          <ul>
            {POPULAR_COMPARISONS.map(([a, b]) => (
              <li key={`${a}-${b}`}>
                <Link href={`/compare/${a}-vs-${b}`}>
                  <b>{tickerForSlug(a)}</b> vs <b>{tickerForSlug(b)}</b> →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}

async function Picker({ a, b }: { a?: string; b?: string }) {
  const coverage = await getCoverage();
  // If the coverage list is unavailable, fall back to the projects we reviewed by hand.
  const options: PickerOption[] = coverage
    ? coverage.map((c) => ({ slug: c.slug, name: c.name, ticker: c.symbol }))
    : PROJECTS.map((p) => ({ slug: p.slug, name: p.name, ticker: p.ticker }));
  const has = (s?: string) => !!s && options.some((o) => o.slug === s);
  const first = has(a) ? a! : options[0].slug;
  const second = has(b) && b !== first ? b! : options.find((o) => o.slug !== first)!.slug;
  return <ComparePicker options={options} initialA={first} initialB={second} />;
}
