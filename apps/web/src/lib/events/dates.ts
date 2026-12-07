/**
 * Finds calendar dates written in English text ("January 7, 2027", "7 Jan 2027", "2027-01-07", "Jan 7").
 * A date without a year is placed on or after the day the text was published.
 */
export type FoundDate = { date: string; at: number; text: string }; // date: YYYY-MM-DD (UTC)

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH = "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DAY = "(\\d{1,2})(?:st|nd|rd|th)?";

const PATTERNS: { re: RegExp; parts: (m: RegExpExecArray) => [string, string, string | undefined] }[] = [
  // January 7, 2027 / Jan 7 2027 / Jan 7
  { re: new RegExp(`\\b${MONTH}\\.? ${DAY}\\b(?:,? (\\d{4}))?`, "gi"), parts: (m) => [m[1], m[2], m[3]] },
  // 7 January 2027 / 7 Jan
  { re: new RegExp(`\\b${DAY} ${MONTH}\\b\\.?(?:,? (\\d{4}))?`, "gi"), parts: (m) => [m[2], m[1], m[3]] },
];
const ISO = /\b(20\d{2})-(\d{2})-(\d{2})\b/g;

export function findDates(text: string, publishedAt: string): FoundDate[] {
  const published = new Date(publishedAt);
  const out: FoundDate[] = [];
  for (const { re, parts } of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const [monthName, dayStr, yearStr] = parts(m as RegExpExecArray);
      const month = MONTHS.indexOf(monthName.slice(0, 3).toLowerCase());
      const day = Number(dayStr);
      if (month < 0 || day < 1 || day > 31) continue;
      let year = yearStr ? Number(yearStr) : published.getUTCFullYear();
      // No year written: a date well before publication means next year (a December post about "Jan 7").
      if (!yearStr && Date.UTC(year, month, day) < published.getTime() - 14 * 86_400_000) year += 1;
      const iso = toIso(year, month, day);
      if (iso) out.push({ date: iso, at: m.index ?? 0, text: m[0] });
    }
  }
  for (const m of text.matchAll(ISO)) {
    const iso = toIso(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (iso) out.push({ date: iso, at: m.index ?? 0, text: m[0] });
  }
  return out.sort((a, b) => a.at - b.at);
}

function toIso(year: number, month: number, day: number): string | null {
  const d = new Date(Date.UTC(year, month, day));
  if (d.getUTCMonth() !== month || d.getUTCDate() !== day) return null; // e.g. Feb 31
  return d.toISOString().slice(0, 10);
}

/** Does the text mention a date-like phrase at all (including months alone and quarters)? Used to skip text quickly. */
export function mentionsDate(text: string): boolean {
  return new RegExp(`\\b${MONTH}\\b|\\bQ[1-4] ?20\\d{2}\\b|\\b20\\d{2}-\\d{2}-\\d{2}\\b`, "i").test(text);
}

/** The sentence around a position in the text. */
export function sentenceAt(text: string, at: number): string {
  const start = Math.max(text.lastIndexOf(". ", at), text.lastIndexOf("! ", at), text.lastIndexOf("? ", at));
  const ends = [". ", "! ", "? "].map((s) => text.indexOf(s, at)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) + 1 : text.length;
  return text.slice(start < 0 ? 0 : start + 2, end).trim();
}
