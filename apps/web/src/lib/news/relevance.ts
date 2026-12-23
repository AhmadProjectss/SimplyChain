import type { Candidate } from "./collect";

/**
 * Some official blogs also post general market news or posts about partners (an exchange's blog writing about
 * Bitcoin, say). A blog post counts as news about its project only if it names the project or its ticker.
 * GitHub releases are always the project's own software, so they always count.
 */
export function isAboutProject(c: Candidate): boolean {
  if (c.kind === "release") return true;
  const text = `${c.title} ${c.excerpt}`;
  return [c.projectName, c.ticker].some((name) => name && new RegExp(`\\b${escapeRegExp(name)}\\b`, "i").test(text));
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The same rule, for Claude's instructions. */
export const RELEVANCE_RULE =
  "Only use an item if it is about the project it is listed under. Official blogs sometimes post general market news or news about other projects, partners or an exchange's other products: skip those.";
