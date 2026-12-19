import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ProjectDirectory } from "@/components/ProjectDirectory";
import { getDirectory } from "@/lib/coins/directory";
import { COVERAGE_SIZE } from "@/lib/coins";

export const metadata: Metadata = {
  title: "All projects",
  description: `Browse the ${COVERAGE_SIZE} largest crypto projects, stablecoins excluded. Each one has a plain-language profile and scorecard.`,
};

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader />
      <main className="dir-page">
        <h1>All projects</h1>
        <p className="dir-intro">
          The {COVERAGE_SIZE} largest crypto projects by market value, stablecoins excluded. Open one to see what it
          does, whether it is used, and its scorecard.
        </p>
        <Suspense fallback={<DirectorySkeleton />}>
          <Directory />
        </Suspense>
      </main>
    </>
  );
}

async function Directory() {
  const { rows, live } = await getDirectory();
  if (rows.length === 0) {
    return <p className="empty-note">The project list is temporarily unavailable. Please try again in a few minutes.</p>;
  }
  return (
    <>
      <ProjectDirectory rows={rows} />
      <p className="dir-note">
        {live
          ? "Ordered by market value. Prices are refreshed every few minutes and are shown for context, not as advice."
          : "Prices are temporarily unavailable, so this is last week’s list. Please try again in a few minutes."}
      </p>
    </>
  );
}

function DirectorySkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton dir-skeleton-controls" />
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="skeleton dir-skeleton-row" />
      ))}
    </div>
  );
}
