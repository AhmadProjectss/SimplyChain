import { getPartnerships, type Partnership } from "@/lib/partnerships";
import type { Project } from "@/lib/projects";

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const TYPE_LABEL: Record<Partnership["partnerType"], string> = {
  government: "Government",
  financial: "Financial",
  enterprise: "Company",
  other: "Organisation",
};

const STATUS_CLASS: Record<Partnership["status"], string> = {
  announced: "status-announced",
  live: "status-launched",
  "in use": "status-inuse",
};

/** Partnerships with governments, financial institutions and large companies, from the project's official posts. */
export async function ProjectPartnerships({ project }: { project: Project }) {
  if (!project.blogFeed) {
    return (
      <p className="cat-summary">
        We read partnerships from a project’s official blog, and none is listed for {project.name} yet.
      </p>
    );
  }
  const items = await getPartnerships(project.coingeckoId);
  if (items == null) {
    return <p className="cat-summary">Partnerships are collected once a week. This list will appear after the next run.</p>;
  }
  if (items.length === 0) {
    return (
      <p className="cat-summary">
        No partnerships with governments, financial institutions or large companies found in {project.name}’s official
        blog yet.
      </p>
    );
  }
  return (
    <ul className="partner-list">
      {items.map((p) => (
        <li key={`${p.partner}|${p.sourceUrl}`}>
          <div className="partner-head">
            <b>{p.partner}</b>
            <span className="partner-type">{TYPE_LABEL[p.partnerType]}</span>
            <span className={`status ${STATUS_CLASS[p.status]}`}>{p.status === "in use" ? "In use" : p.status[0].toUpperCase() + p.status.slice(1)}</span>
          </div>
          <p className="partner-summary">{p.summary}</p>
          <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="update-meta">
            Official blog · {month.format(new Date(p.sourceDate))} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ProjectPartnershipsSkeleton() {
  return [0, 1].map((i) => <div key={i} className="skeleton" style={{ height: 56 }} />);
}
