import Link from "next/link";
import { getLatestUpdates, getWeeklyHighlights, type LatestStatus } from "@/lib/news";

const SHOWN = 4;

const STATUS_LABEL: Record<LatestStatus, string> = {
  released: "Released",
  live: "Live",
  announced: "Announced",
};
// Same colours as the highlights: shipped is green, announced is grey.
const STATUS_CLASS: Record<LatestStatus, string> = {
  released: "status-launched",
  live: "status-launched",
  announced: "status-announced",
};

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "Latest" column on the homepage: the newest updates from official sources, skipping what "This week" shows. */
export async function Latest() {
  const [latest, highlights] = await Promise.all([getLatestUpdates(), getWeeklyHighlights()]);
  const inHighlights = new Set(highlights?.items.map((h) => h.sourceUrl) ?? []);
  const items = (latest?.items ?? []).filter((i) => !inHighlights.has(i.sourceUrl)).slice(0, SHOWN);

  if (items.length === 0) {
    return <p className="empty-note">No new updates from the projects’ official sources in the last two weeks.</p>;
  }

  return (
    <ul className="latest-list">
      {items.map((i) => (
        <li key={i.sourceUrl} className="latest-item">
          <div className="latest-meta">
            <Link href={`/projects/${i.slug}`} className="latest-project">
              {i.projectName}
            </Link>
            <span className={`status ${STATUS_CLASS[i.status]}`}>{STATUS_LABEL[i.status]}</span>
          </div>
          <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer" className="latest-title">
            {i.title}
          </a>
          <span className="latest-source">
            {i.sourceKind === "blog" ? "Official blog" : "GitHub"} · {shortDate.format(new Date(i.publishedAt))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LatestSkeleton() {
  return [0, 1, 2, 3].map((i) => <div key={i} className="skeleton latest-skeleton" />);
}
