import { getProjectUpdates } from "@/lib/news/project";
import type { Project } from "@/lib/projects";

const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "Latest developments" on a project page: its newest official posts and releases, each linked to its source. */
export async function ProjectUpdates({ project }: { project: Project }) {
  if (!project.blogFeed && !project.github) {
    return (
      <p className="cat-summary">
        No official blog feed or public code repository is listed for {project.name}, so we can’t show its updates yet.
      </p>
    );
  }
  const updates = await getProjectUpdates(project);
  if (updates.length === 0) {
    return <p className="cat-summary">No posts or releases from {project.name}’s official sources in the last 3 months.</p>;
  }
  return (
    <ul className="update-list">
      {updates.map((u) => (
        <li key={u.url}>
          <a href={u.url} target="_blank" rel="noopener noreferrer" className="update-title">
            {u.title}
          </a>
          <span className="update-meta">
            {u.kind === "blog" ? "Official blog" : "GitHub release"} · {date.format(new Date(u.publishedAt))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ProjectUpdatesSkeleton() {
  return [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 40 }} />);
}
