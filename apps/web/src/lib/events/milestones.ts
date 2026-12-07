import type { Project } from "@/lib/projects";
import { mapLimit } from "@/lib/util/pool";
import type { UpcomingEvent } from "./types";

type Milestone = { title: string; due_on: string | null; html_url: string; open_issues: number; closed_issues: number };

/**
 * Open GitHub milestones with a due date in the window: the project's own target dates for upcoming software.
 * Due dates are targets and often move, so they are always "estimated".
 */
export async function milestoneEvents(projects: Project[], from: number, to: number): Promise<UpcomingEvent[]> {
  const headers: Record<string, string> = { accept: "application/vnd.github+json", "user-agent": "SimplyChain/0.1" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const lists = await mapLimit(
    projects.filter((p) => p.github),
    8,
    async (p) => {
      try {
        const res = await fetch(`https://api.github.com/repos/${p.github}/milestones?state=open&per_page=50`, {
          headers,
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) throw new Error(`GitHub ${res.status}`);
        const milestones = (await res.json()) as Milestone[];
        return milestones
          .filter((m) => m.due_on && Date.parse(m.due_on) >= from && Date.parse(m.due_on) <= to)
          .map(
            (m): UpcomingEvent => ({
              slug: p.slug,
              coingeckoId: p.coingeckoId,
              ticker: p.ticker,
              projectName: p.name,
              title: `Software milestone “${m.title.trim()}”`,
              description: `Target date set by the developers in ${p.github}. ${m.closed_issues} of ${m.open_issues + m.closed_issues} planned tasks are done.`,
              date: m.due_on!.slice(0, 10),
              precision: "day",
              certainty: "estimated",
              kind: "release",
              sourceLabel: "GitHub milestone",
              sourceUrl: m.html_url,
              sourceDate: null,
            }),
          );
      } catch (err) {
        console.warn(`[events] milestones ${p.slug} unavailable:`, (err as Error).message);
        return [];
      }
    },
  );
  return lists.flat();
}
