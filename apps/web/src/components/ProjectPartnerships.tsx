import { getPartnerships, type Partnership } from "@/lib/partnerships";
import type { Project } from "@/lib/projects";

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const TYPE_LABEL: Record<Partnership["partnerType"], string> = {
  government: "Government",
  financial: "Financial",
  enterprise: "Company",
  other: "Organisation",
};

const STATUS: Record<Partnership["status"], [label: string, cls: string]> = {
  announced: ["Announced", "status-announced"],
  live: ["Live", "status-launched"],
  "in use": ["In use", "status-inuse"],
};

const SHOWN = 6; // the rest open with "Show all"

function Head({ name, count }: { name: string; count?: number }) {
  return (
    <div className="partners-head">
      <div>
        <h2 id="partnerships-title">Partnerships and adoption</h2>
        <p className="partners-sub">Governments, banks and large companies using or working with {name}</p>
      </div>
      {count != null && count > 0 && <span className="partners-count">{count} found</span>}
    </div>
  );
}

function Card({ p }: { p: Partnership }) {
  const [label, cls] = STATUS[p.status];
  return (
    <li className="partner-card">
      <div className="partner-top">
        <span className="partner-type">{TYPE_LABEL[p.partnerType]}</span>
        <span className={`status ${cls}`}>{label}</span>
      </div>
      <b className="partner-name">{p.partner}</b>
      <p className="partner-summary">{p.summary}</p>
      <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="partner-source">
        {new URL(p.sourceUrl).hostname.replace(/^www\./, "")} · {month.format(new Date(p.sourceDate))} ↗
      </a>
    </li>
  );
}

/** Partnerships with governments, financial institutions and large companies, from official posts and hand-checked sources. */
export async function ProjectPartnerships({ project }: { project: Project }) {
  const items = await getPartnerships(project.coingeckoId);
  if (!project.blogFeed && !items?.length) {
    return (
      <>
        <Head name={project.name} />
        <p className="partners-empty">
          We read partnerships from a project’s official blog, and none is listed for {project.name} yet.
        </p>
      </>
    );
  }
  if (items == null || items.length === 0) {
    return (
      <>
        <Head name={project.name} />
        <p className="partners-empty">
          {items == null
            ? "Partnerships are collected once a week. This list will appear after the next run."
            : `No partnerships with governments, financial institutions or large companies found in ${project.name}’s official blog yet.`}
        </p>
      </>
    );
  }
  const first = items.slice(0, SHOWN);
  const rest = items.slice(SHOWN);
  return (
    <>
      <Head name={project.name} count={items.length} />
      <ul className="partner-grid">
        {first.map((p) => (
          <Card key={`${p.partner}|${p.sourceUrl}`} p={p} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="partners-more">
          <summary>Show {rest.length} more</summary>
          <ul className="partner-grid">
            {rest.map((p) => (
              <Card key={`${p.partner}|${p.sourceUrl}`} p={p} />
            ))}
          </ul>
        </details>
      )}
      <p className="partners-note">
        Listed, not scored: an announcement alone doesn’t mean it’s in use. Each card links to its source.
      </p>
    </>
  );
}

export function ProjectPartnershipsSkeleton({ name }: { name: string }) {
  return (
    <>
      <Head name={name} />
      <div className="partner-grid">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton" style={{ height: 120 }} />
        ))}
      </div>
    </>
  );
}
