export type EventKind = "upgrade" | "governance" | "unlock" | "launch" | "deadline" | "release" | "other";

/** confirmed: the project gives a specific date. estimated: a target, a range, or "expected" wording. */
export type EventCertainty = "confirmed" | "estimated";

export type UpcomingEvent = {
  slug: string;
  coingeckoId: string;
  ticker: string;
  projectName: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD (UTC). With precision "month", the first day of that month.
  precision: "day" | "month";
  certainty: EventCertainty;
  kind: EventKind;
  sourceLabel: "Official blog" | "GitHub release" | "GitHub milestone";
  sourceUrl: string;
  sourceDate: string | null; // when the source was published (ISO), if known
};

export type UpcomingEvents = {
  items: UpcomingEvent[];
  method: "ai" | "keywords";
  generatedAt: string;
  projects: string[]; // names of the projects whose sources were read
};

export const WINDOW_DAYS = 61; // "the next 2 months"
