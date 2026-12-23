/**
 * A partnership between a covered project and a government, financial institution or large company,
 * as stated in the project's own official posts. Information only: listed, never scored.
 */
export type PartnerType = "government" | "financial" | "enterprise" | "other";

/** announced: an agreement or plan. live: launched or integrated. in use: the post reports real use (users, volume…). */
export type PartnershipStatus = "announced" | "live" | "in use";

export type Partnership = {
  slug: string;
  coingeckoId: string;
  projectName: string;
  partner: string; // organisation name, e.g. "Swiss National Bank"
  partnerType: PartnerType;
  status: PartnershipStatus;
  summary: string; // one plain sentence: what the partnership is
  evidence: string; // exact words from the source
  sourceTitle: string;
  sourceUrl: string;
  sourceDate: string; // ISO date the source was published
  firstSeenAt: string; // when the weekly job first found it (ISO)
};

/** Same project + same organisation = same partnership, however the name is spelled. */
export function partnershipKey(p: Pick<Partnership, "coingeckoId" | "partner">): string {
  const name = p.partner
    .toLowerCase()
    .replace(/\b(the|inc|ltd|llc|plc|ag|sa|gmbh|corp(oration)?|co)\b\.?/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return `${p.coingeckoId}|${name}`;
}

const STATUS_RANK: Record<PartnershipStatus, number> = { announced: 0, live: 1, "in use": 2 };

/**
 * Merges newly found partnerships into the saved ones. A newer post about the same partnership replaces
 * the older one (its status may have moved from announced to live), but keeps when it was first seen.
 */
export function mergePartnerships(saved: Partnership[], found: Partnership[]): Partnership[] {
  const byKey = new Map(saved.map((p) => [partnershipKey(p), p]));
  for (const p of found) {
    const key = partnershipKey(p);
    const old = byKey.get(key);
    if (!old) {
      byKey.set(key, p);
      continue;
    }
    const newer = Date.parse(p.sourceDate) > Date.parse(old.sourceDate);
    const further = STATUS_RANK[p.status] > STATUS_RANK[old.status];
    if (newer || further) byKey.set(key, { ...p, firstSeenAt: old.firstSeenAt });
  }
  return [...byKey.values()].sort(
    (a, b) => a.projectName.localeCompare(b.projectName) || Date.parse(b.sourceDate) - Date.parse(a.sourceDate),
  );
}
