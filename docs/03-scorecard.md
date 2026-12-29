# 03 — Fundamental Evaluation System (Scorecard)

Each project is scored across four categories. Every score is backed by **evidence** and a **simple explanation**.

## Categories

| Category | What we evaluate |
|---|---|
| Adoption | Actual usage and active users |
| Financial performance | Fees, revenue and profitability |
| Tokenomics | Supply, inflation and token utility |
| Development | Developer activity and innovation |

> **Change (December 2026):** Institutional adoption is no longer a score. Next to Adoption it read as a duplicate, and a fair score needs a hand review of every claim. The site now shows a **Partnerships list** instead: deals with governments, financial institutions and large companies, found in each project's official blog by the weekly job (Claude reads the posts). Each entry gives the status (announced, live or in use), quotes the words it comes from, which are checked against the post, and links to it. The list is kept from week to week, in the `partnerships` table and in `data/weekly.json`. Section 5 below is the original design, kept for reference.

> **Change (December 2026):** Decentralization is no longer a score. The data it needs (independent operators, how voting power is spread) is hard to collect in the same way for every project from free sources, so it always read "No data yet". Section 6 below is the original design, kept for reference. Parts of this page written before these two changes still say "six categories".

## Each score contains

- **Score.** The scale isn't decided yet. A draft proposal is below (see [Proposed scoring methodology](#proposed-scoring-methodology)).
- **Plain-language explanation.** One or two sentences a beginner understands.
- **Evidence.** The specific facts and metrics behind the score.
- **Sources.** A link and date for every piece of evidence.

## Evidence levels

> An announced partnership is not the same as actual adoption.

Claims are classified by how far they have progressed in reality:

| Level | Meaning | Example |
|---|---|---|
| 1. Announced | Stated publicly, nothing shipped | "X partners with Y" press release |
| 2. Integration completed | Technical work done | Integration live in a test or limited release |
| 3. Product deployed | Available to real users | Feature live on mainnet |
| 4. Active usage | Measurably used | Transactions, active users, TVL |
| 5. Revenue generating | Usage produces fees or revenue | Protocol fees from that integration |

Higher levels count more toward the score. Level 1 alone should count little or nothing toward Adoption or Institutional adoption.

---

## Proposed scoring methodology

> **Status: DRAFT proposal for the owner's decision.** Nothing below is final. Thresholds are first guesses meant to be tuned once real data for 10–20 projects is collected. Data sources are described in [04-research-pipeline.md](04-research-pipeline.md).

### A. Scoring scale

**Proposal: whole numbers from 0 to 10, always shown together with a plain label.**

| Score | Label | Meaning for a beginner |
|---|---|---|
| 8–10 | Strong | Clear, measured evidence. Among the best in its peer group. |
| 5–7 | Moderate | Real but limited evidence, or mixed signals. |
| 2–4 | Weak | Little measured evidence, mostly early or announced. |
| 0–1 | Very weak | Almost no evidence, or serious red flags. |
| — | Not scored | Not enough data to score. Never shown as 0. |

**Alternatives considered:**

| Option | For | Against |
|---|---|---|
| **0–10 (proposed)** | Everyone understands "7 out of 10". Few enough steps that a 1-point change means something. Fits in a small `ScoreBadge`. | Can still look more precise than the data really is. The label next to it reduces this. |
| 0–100 | Fine-grained, good for formulas. | False precision: 63 vs 66 means nothing to a reader and invites ranking and "buy" reading. Can still be used *internally* and rounded to 0–10. |
| Letter grades (A–F) | Familiar from school and credit ratings. | Strongly suggests a rating or recommendation, which is the not-financial-advice risk. Meaning of "C" differs by country. |
| Labels only (Strong / Moderate / Weak) | Simplest, least advice-like. | Too coarse to show change over time or differences between close projects. Hard to compare two "Moderate" projects. |

The 0–10 number plus the label gives the precision of a number with the plain reading of a label.

### B. How a category score is calculated

Same recipe for every category:

1. **Collect metrics.** Each category has 2–4 metrics (tables below).
2. **Score each metric 0–10** using the thresholds below, or, where a fixed threshold is unfair across project types, by **percentile within the peer group** (see section D): top 10% = 9–10, top 25% = 7–8, middle = 4–6, bottom 25% = 0–3.
3. **Weight the metrics** into a raw category score (weights in the tables).
4. **Apply the evidence rule** (below): claims count only by their evidence level.
5. **Round** to a whole number. A human reviewer may move it by **at most ±1** and must write a one-line reason, which is shown on the page.
6. If fewer than half of the metric weight has data, the category is **Not scored (—)**.

#### Evidence rule (applies to every category that uses claims)

Each claim (integration, partnership, deployment) counts with a multiplier based on its [evidence level](#evidence-levels):

| Evidence level | Counts as |
|---|---|
| 1. Announced | 0% (shown on the page, but adds nothing) |
| 2. Integration completed | 25% |
| 3. Product deployed | 50% |
| 4. Active usage | 85% |
| 5. Revenue generating | 100% |

Plus **caps**: if a category's best evidence is only Level 1–2, the category score can't go above **3**. If the best is Level 3, the cap is **6**. Scores of 7+ need Level 4 or 5 evidence. This makes "announced partnership ≠ adoption" a hard rule, not a judgment call.

### C. The six categories

Thresholds below are **starting proposals** for a Layer 1 peer group unless noted. Peer groups with very different sizes (e.g. small DeFi apps) use percentiles instead.

#### 1. Adoption: is it actually used?

| Metric | Weight | Source (free first) |
|---|---|---|
| Daily active addresses / users (30-day average) | 35% | Native chain APIs (ICP dashboard, Hedera mirror node), block explorers, Dune (community queries), Artemis |
| Daily transactions (30-day average, excluding known spam/system transactions where possible) | 25% | Native APIs, block explorers |
| Total value locked or value held in apps | 20% | DeFiLlama |
| Growth: change in active users over 6 months | 20% | Same as above, stored history |

| Band | Rubric |
|---|---|
| 8–10 | Top quarter of peers on users and transactions, and flat or growing over 6 months. |
| 5–7 | Real, steady usage but well below leaders, or high usage that is falling. |
| 2–4 | Low usage, or usage mostly from a few apps or bots. |
| 0–1 | Almost no measurable usage. |

Evidence levels: individual app/partner claims count only at Level 4+ (usage). Caps from section B apply.

**Implemented now (site v0.2, free sources only).** Daily active users aren't available for free across chains, so the site scores Adoption from what is:

| Metric | Weight | Source |
|---|---|---|
| Transactions in the last 24 hours | 30% | Blockchair stats API (Bitcoin, Ethereum, XRP, Stellar, Cardano, Litecoin, Dogecoin, Bitcoin Cash) |
| Value locked in apps (TVL) | 25% | DeFiLlama |
| Stablecoins held on the network | 20% | DeFiLlama stablecoins |
| DEX trading volume, last 30 days | 15% | DeFiLlama DEX overview |
| Change in value locked, 6 months | 10% | DeFiLlama |

The usual rule applies: a category needs data for at least half its weight, so a token without its own network (an app token) isn't scored on Adoption. Networks used mainly to hold or send value (Bitcoin) score lower on the app metrics; the transaction count balances that where Blockchair covers the chain.

#### 2. Financial performance: does usage produce fees or revenue?

| Metric | Weight | Source |
|---|---|---|
| Fees paid by users (annualised, last 90 days) | 40% | DeFiLlama fees/revenue, Token Terminal (if free access allows), native APIs (e.g. ICP cycles burned) |
| Protocol revenue (what goes to the protocol/treasury/burn) | 30% | DeFiLlama, Token Terminal |
| Revenue vs token issuance ("is it paying for itself?") | 20% | Revenue ÷ value of new tokens issued in the same period |
| Trend: 6-month change in fees | 10% | Stored history |

| Band | Rubric |
|---|---|
| 8–10 | Meaningful fees from many users, and revenue covers a large share (≥ 50%) of token issuance. |
| 5–7 | Real fees, but issuance is much larger than revenue (10–50%). |
| 2–4 | Small fees, mostly subsidised by token issuance (< 10%). |
| 0–1 | No measurable fees or revenue. |

Evidence levels: only Level 5 (revenue generating) claims count here. Fee data from an aggregator counts as Level 5 evidence by definition.

#### 3. Tokenomics: is the token design healthy, and is the token needed?

| Metric | Weight | Source |
|---|---|---|
| Net annual inflation (new issuance minus burns) | 30% | CoinGecko/CoinPaprika supply, native APIs, project docs |
| Supply concentration (share held by top holders, team, foundation) | 25% | Block explorers, project disclosures |
| Upcoming unlocks in the next 12 months, as % of circulating supply | 20% | Project docs, vesting schedules (unlock trackers are mostly paid) |
| Token utility: is the token required to use the network? | 25% | Rubric from docs, reviewed by a human |

| Band | Rubric |
|---|---|
| 8–10 | Inflation < 2% net (or deflationary from real usage), no large unlocks, widely held, token required for core use. |
| 5–7 | Inflation 2–7%, some unlocks or concentration, clear but limited utility. |
| 2–4 | Inflation > 7%, large unlocks (> 10% of supply) coming, or token mostly used for speculation/governance only. |
| 0–1 | Extreme concentration or hidden/unclear supply. |

Evidence levels: "token will be used for X" is Level 1 and doesn't count toward utility until deployed (Level 3+).

#### 4. Development: is it being actively built?

| Metric | Weight | Source |
|---|---|---|
| Monthly active developers across the project's main repositories (90-day average) | 40% | GitHub API (free), Electric Capital developer report (yearly) |
| Commits/merged pull requests per month in core repos | 25% | GitHub API |
| Releases shipped to mainnet in the last 12 months | 20% | GitHub releases, project changelogs |
| Breadth: number of distinct contributors outside the core team | 15% | GitHub API |

| Band | Rubric |
|---|---|
| 8–10 | Large, steady contributor base; regular mainnet releases. |
| 5–7 | Active core team, few outside contributors, releases a few times a year. |
| 2–4 | Small or shrinking team, rare releases. |
| 0–1 | Little or no public activity for 6+ months. |

Notes: count only repos the project marks as official, and ignore forks and bots to avoid gaming. Closed-source development is scored "—" for the missing parts, not 0, with a note.

#### 5. Institutional adoption: are real organisations using it? *(replaced by the Partnerships list, see above)*

Scored from a **list of claims**, not one metric.

| Input | Source |
|---|---|
| Each named organisation integration, with its evidence level | Official announcements (Level 1 until shown otherwise), partner's own site, on-chain proof, usage data |
| Size/relevance of the organisation (small, medium, large or regulated) | Human judgment with a written reason |

Points per claim = size points (small 1, medium 2, large/regulated 3) × evidence multiplier (section B). Total points map to the score:

| Band | Rubric |
|---|---|
| 8–10 | Several large or regulated organisations at Level 4–5 (actual usage or revenue). |
| 5–7 | Some real deployments (Level 3–4), mostly smaller organisations. |
| 2–4 | Mostly announcements and pilots (Level 1–2). |
| 0–1 | None. |

This is the category most exposed to hype. The cap rule (best evidence Level 1–2 → max 3) matters most here.

#### 6. Decentralization: who controls the network?

| Metric | Weight | Source |
|---|---|---|
| Nakamoto coefficient (smallest number of entities that could stop or control consensus) | 35% | Native APIs (e.g. ICP node providers, Hedera council members), third-party trackers where available |
| Node/validator distribution (number of independent operators, countries, data centers / hosting providers) | 25% | Native APIs |
| Governance: who can change the protocol, and how concentrated voting power is | 25% | Governance docs, on-chain voting data |
| Permissionless participation: can anyone run a node or validator? | 15% | Docs, rubric |

| Band | Rubric |
|---|---|
| 8–10 | Many independent operators, anyone can join, no single group can control upgrades. |
| 5–7 | Reasonable spread but permissioned, or voting power concentrated in a few large holders. |
| 2–4 | Small, approved set of operators, or one organisation controls upgrades. |
| 0–1 | Effectively run by one company. |

Evidence levels: "we plan to open up node operation" is Level 1 and doesn't count until live (Level 3+).

### D. Overall score vs category-only scores

**Recommendation: no overall score at launch. Show the six category scores only.**

Why:

- **Not-financial-advice risk.** A single "7.4/10" reads like a buy rating. Six separate scores read like a description: "strong at X, weak at Y".
- **The weights would be arbitrary.** Is decentralization worth more than revenue? It depends on what the reader cares about. One number hides that choice.
- **Different project types.** An overall score would rank a payment network against a storage network as if they were the same thing.

What to show instead: the six-score row plus a one-line "profile" generated from them, e.g. *"Strong development, moderate adoption, weak institutional adoption."* Every score page carries a short "Not financial advice. Scores explain fundamentals, not price." line.

If an overall score is ever added (e.g. for directory sorting), it should be clearly labelled, use published weights, and let users choose their own weights.

### E. Comparing different project types fairly

1. **Peer groups.** Every project has one primary type (Layer 1, Layer 2, DeFi, Oracle, Storage, Payments…). Metrics that depend on size (users, fees, developers) are scored by **percentile within the peer group**. Fixed thresholds are kept only for metrics that mean the same thing everywhere (inflation %, unlocks %, Nakamoto coefficient).
2. **Show the peer group.** Every score says what it is relative to: "7 · relative to Layer 1s".
3. **"Not applicable" is allowed.** Some metrics don't fit some types (e.g. node distribution for a DeFi app that runs on Ethereum: score the host chain's risk as a note instead). Not applicable metrics are dropped and the remaining weights scaled up.
4. **Cross-type comparisons get a warning.** The comparison page shows "These projects are different types; scores are each relative to their own peer group" when types differ. ICP vs HBAR are both Layer 1, so this doesn't apply there.
5. **Minimum peer group size.** A peer group needs at least ~8 scored projects before percentiles are used; until then, use the fixed thresholds and mark scores as "early".

### F. Who sets the score, refresh, history, publishing

- **Formula first, human second.** The formula produces the score; AI collects data and drafts the explanation; a human reviewer approves and may adjust by ±1 with a public reason. AI never sets a score on its own.
- **Refresh:** metric data weekly; scores recalculated weekly but only published when they change by 1+ point or monthly, whichever comes first, to avoid noise. Evidence claims update as they're found.
- **History:** keep every published score with its date and inputs. Useful for "score history" later (a possible premium feature in [07-business-model.md](07-business-model.md)).
- **Publish the methodology** on a public `/methodology` page. Openness is part of being objective and is good for SEO.

### G. Worked example: Internet Computer (ICP)

> ⚠️ **ILLUSTRATIVE ONLY.** Every number below is a **placeholder** made up to show how the method works. None of it was checked against real data. Do not publish or quote it.

Peer group: **Layer 1.**

| Category | Inputs (placeholder) | Metric scores → raw | Evidence check | Final |
|---|---|---|---|---|
| Adoption | Active users: 40th–60th percentile of L1s → 5. Transactions: top 25% → 7. TVL: bottom 25% → 2. 6-month user growth: +15% → 6. | 0.35×5 + 0.25×7 + 0.20×2 + 0.20×6 = **5.1** | Best evidence Level 4 → no cap | **5 · Moderate** |
| Financial performance | Fees (cycles burned): middle of peers → 5. Protocol revenue (burned, so all of it): → 5. Revenue vs issuance: ~5% → 3. 6-month fee trend: rising → 6. | 0.4×5 + 0.3×5 + 0.2×3 + 0.1×6 = **4.1** | Fee data = Level 5 | **4 · Weak** |
| Tokenomics | Net inflation ~6% → 5. Concentration: moderate → 5. Unlocks next 12 months: low → 7. Utility: required (cycles for compute, governance staking) → 9. | 0.30×5 + 0.25×5 + 0.20×7 + 0.25×9 = **6.4** | Utility is deployed (Level 3+) | **6 · Moderate** |
| Development | Active devs: top 10% of L1s → 9. Commits: top 25% → 8. Releases: frequent → 9. Outside contributors: few → 4. | 0.40×9 + 0.25×8 + 0.20×9 + 0.15×4 = **8.0** | n/a | **8 · Strong** |
| Institutional adoption | 6 claims: 4 announced (Level 1, 0 pts), 1 pilot (Level 2, medium org: 2×0.25 = 0.5), 1 deployed (Level 3, medium org: 2×0.5 = 1.0). Total 1.5 pts → raw ~4. | **4** | Best evidence Level 3 → cap 6, no effect | **4 · Weak** |
| Decentralization | Nakamoto coefficient (placeholder) → 6. Node providers spread over many data centers → 7. Governance: open voting but large holders dominate → 4. Node operation permissioned (approved by governance) → 3. | 0.35×6 + 0.25×7 + 0.25×4 + 0.15×3 = **5.3** | "Permissionless nodes planned" = Level 1, not counted | **5 · Moderate** |

**Displayed profile (illustrative):** *"Strong development; moderate adoption, tokenomics and decentralization; weak revenue and institutional adoption. Relative to Layer 1s. Not financial advice."*

What this example shows:

- The 4 announced partnerships add **nothing** to Institutional adoption, even though they would make headlines.
- Development scores well because it's measured from GitHub, which is hard to fake.
- No overall number is shown.

**Real data needed to replace placeholders:** ICP active users and transactions (ICP dashboard API), cycles burned and ICP minted (ICP dashboard API / NNS), TVL (DeFiLlama), GitHub activity on `dfinity` org repos, node provider and data center counts (ICP dashboard), NNS voting power distribution.

## Implementation status (v0)

A first version runs on the project pages (`/projects/[slug]`). The code is in `apps/web/src/lib/scoring/index.ts`.

- **Coverage:** the 70 largest coins by market cap, stablecoins excluded, refreshed with the market data. Each coin's sources are looked up automatically (`apps/web/src/lib/coins/`). Hand-reviewed text in `lib/projects.ts` is optional and takes precedence. "What the token is for" is only scored for hand-reviewed projects; otherwise it counts as missing data.

- **Scored now:** Revenue (DeFiLlama fees and revenue, compared with token issuance from CoinGecko), Tokenomics (supply growth, supply not yet circulating, token utility), and Development (GitHub: weekly active developers, commits, releases, contributors).
- **Not scored yet:** Adoption (no free source for users and transactions per chain yet; TVL is shown for context). Holder concentration in Tokenomics isn't collected yet either.
- **Fixed draft thresholds:** each peer group has fewer than 8 projects, so v0 uses fixed thresholds instead of percentiles. Pages show this as "Early · draft method".
- The 50% coverage rule, the 0–10 bands and "no overall score" are applied as described above.

## Open questions

Items ticked below have a **proposed** answer in the draft methodology above. They stay open for the owner to confirm.

- [x] What scale should scores use (0–10, 0–100, letter grades, or qualitative labels like Strong / Moderate / Weak)? → *Proposed: 0–10 with a label. See [A](#a-scoring-scale).*
- [x] Is there an overall score, or only per-category scores? An overall number is easy to read as "buy / don't buy". → *Proposed: category scores only at launch. See [D](#d-overall-score-vs-category-only-scores).*
- [x] How do we compare projects of different types fairly (e.g. a Layer 1 vs a DeFi app)? Should scores be relative to the category? → *Proposed: peer-group percentiles for size metrics. See [E](#e-comparing-different-project-types-fairly).*
- [x] Who sets the final score: a formula from metrics, a human reviewer, AI with human approval, or a mix? → *Proposed: formula, human may adjust ±1 with a reason. See [F](#f-who-sets-the-score-refresh-history-publishing).*
- [x] How often are scores refreshed, and do we keep score history? → *Proposed: weekly data, keep full history. See [F](#f-who-sets-the-score-refresh-history-publishing).*
- [x] Should the methodology be published on a public page? → *Proposed: yes, at `/methodology`.*
- [ ] Owner sign-off on the draft methodology, especially the evidence multipliers, caps and thresholds.
- [ ] What is the peer-group (project type) list? Linked to the directory category question in [02-site-structure.md](02-site-structure.md).
- [ ] Calibration: collect real data for 10–20 projects and tune thresholds before launch.
