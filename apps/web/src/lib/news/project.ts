import { cacheLife } from "@/lib/cache";
import type { Project } from "@/lib/projects";
import { collectCandidates } from "./collect";

/** One recent post or release from a project's own official sources. */
export type ProjectUpdate = {
  kind: "blog" | "release";
  title: string;
  url: string;
  publishedAt: string;
};

const SHOWN = 5;
const DAYS = 90;

/**
 * The newest posts and releases from one project's official blog and GitHub repository, for its profile page.
 * Fetched live and cached for 6 hours; a source that fails is skipped.
 */
export async function getProjectUpdates(project: Project): Promise<ProjectUpdate[]> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 6 * 3600, expire: 86_400 });
  const items = await collectCandidates([project], DAYS);
  return items.slice(0, SHOWN).map((c) => ({
    kind: c.kind,
    // Release names like "Solana software release v1.2" read better without the project name.
    title: c.kind === "release" ? `Software release ${c.title.slice(`${c.projectName} software release `.length)}` : c.title,
    url: c.url,
    publishedAt: c.publishedAt,
  }));
}
