# 08 — Wireframe Specs

Text wireframes for the four core pages in [02-site-structure.md](02-site-structure.md). They describe **what goes where** before anything is drawn in Figma (see [06-roadmap.md](06-roadmap.md)).

> Status: **draft.** These are starting points for Figma, not final designs. All numbers in the sketches are fake placeholders.

## Design philosophy (applies to every page)

- **Light theme.** White or very light backgrounds, one calm accent color, no dark mode at launch.
- **Minimal text.** Short headings, one-line explanations, details behind "Show more".
- **One idea per section.** Each section answers one question from [01-product-vision.md](01-product-vision.md#questions-simplychain-answers).
- **Evidence is always one click away.** Every score or claim has a source link and date nearby.
- **Not advice.** No "buy / sell" words, no green/red price hype. Price is shown, but never as the hero.

## Shared page frame

Every page uses the same header and footer.

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ SimplyChain     Projects   Compare   Methodology      [ 🔍 Search ]│  ← Header
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                           page content                               │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ About · Methodology · Disclaimer · Sources      Not financial advice │  ← Footer
└──────────────────────────────────────────────────────────────────────┘
```

- **Header:** logo (links home), three nav links, compact search (hidden on the homepage, where the big search is the hero).
- **Footer:** links to About, Methodology, Disclaimer; a short "Not financial advice" line on every page.
- **Mobile:** header collapses to logo + search icon + menu icon. Nav opens as a full-width sheet.

Breakpoints assumed: **desktop ≥ 1024px**, tablet 640–1023px (behaves like desktop with fewer columns), **mobile < 640px**.

---

## 1. Homepage

**Purpose:** get users to a project, or a comparison, as fast as possible. Very little text.

### Desktop layout (top to bottom)

| # | Section | Components | Content |
|---|---|---|---|
| 1 | Header | `SiteHeader` (without compact search) | Logo, nav links |
| 2 | Hero search | `SearchBar` (large), `SearchSuggestions` | One short line ("Crypto, made simple."), a big search box, 3–4 quick chips (e.g. ICP, HBAR, ETH) |
| 3 | Featured projects | `SectionHeader`, `ProjectCard` × 4 | Logo, name, ticker, category tag, one-line "what it does", 3 mini category scores |
| 4 | Latest developments | `SectionHeader`, `DevelopmentItem` × 4–5 | Project logo, one-line headline, `EvidenceLevelTag`, date, `SourceLink`. "See all" link |
| 5 | Popular comparisons | `SectionHeader`, `ComparisonCard` × 3 | Two logos with "vs", names, link to comparison page |
| 6 | Footer | `SiteFooter` | Links, not-advice line |

### Sketch

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ SimplyChain                         Projects  Compare  Methodology │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                     Crypto, made simple.                             │
│        ┌──────────────────────────────────────────────┐              │
│        │ 🔍  Search a project, e.g. ICP or Hedera     │              │
│        └──────────────────────────────────────────────┘              │
│                [ICP]  [HBAR]  [ETH]  [SOL]                           │
│                                                                      │
│  Featured projects                                         See all → │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐         │
│  │ ◯ ICP      │ │ ◯ HBAR     │ │ ◯ ETH      │ │ ◯ LINK     │         │
│  │ Layer 1    │ │ Layer 1    │ │ Layer 1    │ │ Oracle     │         │
│  │ one line…  │ │ one line…  │ │ one line…  │ │ one line…  │         │
│  │ A 7 D 8 T 5│ │ A 6 D 6 T 6│ │ A 9 D 8 T 7│ │ A 7 D 7 T 6│         │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘         │
│                                                                      │
│  Latest developments                        Popular comparisons      │
│  ┌───────────────────────────────────┐     ┌──────────────────────┐  │
│  │ ◯ ICP  Headline…  [Deployed] 2d ↗ │     │ ◯ ICP  vs  ◯ HBAR  → │  │
│  │ ◯ HBAR Headline…  [Announced] 3d↗ │     │ ◯ ETH  vs  ◯ SOL   → │  │
│  │ ◯ ETH  Headline…  [Usage] 5d    ↗ │     │ ◯ LINK vs  ◯ BAND  → │  │
│  └───────────────────────────────────┘     └──────────────────────┘  │
├──────────────────────────────────────────────────────────────────────┤
│ About · Methodology · Disclaimer               Not financial advice  │
└──────────────────────────────────────────────────────────────────────┘
```

(A 7 = Adoption score 7, D = Development, T = Tokenomics. Which three mini scores to show is a design choice; see [03-scorecard.md](03-scorecard.md).)

### Mobile differences

- Hero search stays at the top and fills the width. Quick chips scroll sideways.
- Featured projects become a **horizontal swipe row** of cards (1.2 cards visible to hint at scrolling).
- Latest developments and Popular comparisons stack vertically (developments first).
- Show 3 developments, then "See all".

### Empty and loading states

| State | What the user sees |
|---|---|
| Loading | Grey skeleton cards in each section. Search box is usable immediately. |
| No featured projects | Hide the section (don't show an empty frame). |
| No recent developments | "No new developments this week." with a link to the directory. |
| Search with no results | "No project found for 'xyz'." + "Browse all projects" link. |
| Data source down | Show last known data with a small "Updated 3h ago" note. |

---

## 2. Crypto Directory (`/projects`)

**Purpose:** browse and discover projects.

### Desktop layout (top to bottom)

| # | Section | Components | Content |
|---|---|---|---|
| 1 | Header | `SiteHeader` | With compact search |
| 2 | Page title | `PageTitle` | "All projects" + count (e.g. "52 projects") |
| 3 | Filter bar | `SearchBar` (inline), `CategoryFilter` (chips), `SortSelect` | Search within list; category chips (All, Layer 1, DeFi, Oracles, Storage…); sort by name / market cap / score |
| 4 | Project list | `ProjectTable` with `ProjectRow` | Logo + name + ticker, `CategoryTag`, price, market cap, category score summary (or overall score, if one is adopted), small `LastUpdated` |
| 5 | Pagination | `Pagination` or "Load more" | 25 rows per page |
| 6 | Footer | `SiteFooter` | |

### Sketch

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ SimplyChain              Projects  Compare  Methodology  [🔍     ] │
├──────────────────────────────────────────────────────────────────────┤
│  All projects  · 52                                                  │
│                                                                      │
│  [🔍 Filter by name…   ]   (All) (Layer 1) (DeFi) (Oracles) (Storage)│
│                                                  Sort: Market cap ▾  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Project          Category   Price     Market cap   Scores      │  │
│  ├────────────────────────────────────────────────────────────────┤  │
│  │ ◯ Internet Comp. Layer 1    $0.00     $0.0B        ▮▮▮▮▮▯  →  │  │
│  │ ◯ Hedera  HBAR   Layer 1    $0.00     $0.0B        ▮▮▮▮▯▯  →  │  │
│  │ ◯ Chainlink LINK Oracle     $0.00     $0.0B        ▮▮▮▮▮▯  →  │  │
│  │ …                                                              │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                       ‹ 1  2  3 ›                                    │
├──────────────────────────────────────────────────────────────────────┤
│ About · Methodology · Disclaimer               Not financial advice  │
└──────────────────────────────────────────────────────────────────────┘
```

"Scores" is a compact `ScoreStrip`: six small bars, one per category, in a fixed order. Hover shows category names and values.

### Mobile differences

- The table becomes a **list of compact cards**: logo, name, ticker, category tag on one line; price and market cap on the second; `ScoreStrip` below.
- Category chips scroll sideways. Sort moves into a "Sort & filter" bottom sheet.
- "Load more" button instead of numbered pages.

### Empty and loading states

| State | What the user sees |
|---|---|
| Loading | 8 skeleton rows. |
| Filter returns nothing | "No projects in this category yet." + "Clear filters" button. |
| Project not yet scored | Score cell shows "Not scored yet" in grey, not zeros. |
| Price feed unavailable | Price cell shows "—" with tooltip "Price data temporarily unavailable". |

---

## 3. Individual Project Profile (`/projects/icp`) ⭐

**Purpose:** answer, in plain language, what Internet Computer (ICP) does, whether it is really used, and what the evidence says. The most important page.

### Desktop layout (top to bottom)

Two columns below the project header: **main content (≈ 70%)** and a **sticky side rail (≈ 30%)**.

| # | Section | Components | Content |
|---|---|---|---|
| 1 | Header | `SiteHeader` | |
| 2 | Project header | `ProjectHeader`, `CategoryTag`, `PriceSummary`, `CompareButton` | Logo, "Internet Computer (ICP)", category "Layer 1", one-line summary, price + market cap (small, not the hero), "Compare with…" button, `LastUpdated` |
| 3 | Score overview | `ScoreOverview` (6 × `ScoreBadge`), `DisclaimerNote` | Six category scores in a row, each clickable to jump to its section. Small note: "Scores explain fundamentals. Not financial advice." |
| 4 | Overview | `ProfileSection`, `PlainSummary` | "What does ICP actually do?" 2–3 short sentences. "Read more" expands detail. |
| 5 | Real-world adoption | `ProfileSection`, `ScoreBadge`, `MetricCard` × 3, `EvidenceList` | Score + one-line explanation; metrics (e.g. daily active users, transactions, canisters); evidence items with `EvidenceLevelTag` and `SourceLink` |
| 6 | Revenue & financial performance | `ProfileSection`, `ScoreBadge`, `MetricCard` × 3, `TrendChart` | Fees/revenue, cycles burned, trend over 12 months |
| 7 | Tokenomics & token utility | `ProfileSection`, `ScoreBadge`, `MetricCard`, `SupplyBar` | What the token is used for (bullets), supply, inflation, unlocks |
| 8 | Development activity | `ProfileSection`, `ScoreBadge`, `MetricCard`, `TrendChart` | Active developers, commits per month, recent releases |
| 9 | Institutional adoption | `ProfileSection`, `ScoreBadge`, `EvidenceList` | Integrations grouped by evidence level (Announced shown last and greyed) |
| 10 | Decentralization | `ProfileSection`, `ScoreBadge`, `MetricCard` | Node providers, data centers, governance, Nakamoto-style concentration |
| 11 | Risks & weaknesses | `ProfileSection`, `RiskList` | 3–5 plain risks, each with a source |
| 12 | Latest developments | `ProfileSection`, `DevelopmentItem` × 5 | Headline, why it matters (one line), `EvidenceLevelTag`, date, `SourceLink` |
| 13 | Footer | `SiteFooter` | |

**Side rail (sticky, desktop only):** `SectionNav` (list of sections with the active one highlighted), `KeyFacts` (launch year, consensus, token supply), "Compare ICP with HBAR" shortcut, `LastUpdated`.

**Inside every scored section the order is always the same:** score → one-line explanation → 2–3 metrics → evidence list with sources. This repetition is what makes the page easy to scan.

### Sketch

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ SimplyChain              Projects  Compare  Methodology  [🔍     ] │
├──────────────────────────────────────────────────────────────────────┤
│  ◯  Internet Computer (ICP)   [Layer 1]          $0.00 · MC $0.0B    │
│     A blockchain that runs full apps and websites on-chain.          │
│                                        [ Compare with… ]  Upd. 2d    │
│  ┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐                    │
│  │Adopt.││Fin.  ││Token.││Dev.  ││Inst. ││Decent│                    │
│  │  7   ││  5   ││  6   ││  8   ││  4   ││  6   │  Not fin. advice   │
│  └──────┘└──────┘└──────┘└──────┘└──────┘└──────┘                    │
├────────────────────────────────────────────────┬─────────────────────┤
│  What does ICP actually do?                    │  On this page       │
│  Two or three short sentences…   Read more ▾   │  • Overview         │
│                                                │  • Adoption  ◀      │
│  Real-world adoption                  [ 7 ]    │  • Revenue          │
│  One-line plain explanation.                   │  • Tokenomics       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │  • Development      │
│  │ Users    │ │ Tx / day │ │ Canisters│        │  • Institutional    │
│  │ 0.0k     │ │ 0.0M     │ │ 0.0k     │        │  • Decentralization │
│  └──────────┘ └──────────┘ └──────────┘        │  • Risks            │
│  Evidence                                      │  • Latest           │
│  • Claim …  [Active usage]   Source ↗ 12 Nov   │                     │
│  • Claim …  [Announced]      Source ↗ 02 Oct   │  Key facts          │
│                                                │  Launched  20XX     │
│  Revenue & financial performance      [ 5 ]    │  Supply    000M     │
│  … same pattern …                              │                     │
│                                                │  [ICP vs HBAR →]    │
│  Risks & weaknesses                            │                     │
│  • Risk one … Source ↗                         │                     │
│                                                │                     │
│  Latest developments                           │                     │
│  • Headline · why it matters [Deployed] 3d ↗   │                     │
├────────────────────────────────────────────────┴─────────────────────┤
│ About · Methodology · Disclaimer               Not financial advice  │
└──────────────────────────────────────────────────────────────────────┘
```

### Mobile differences

- Single column. Side rail is removed; `SectionNav` becomes a **sticky horizontal tab strip** under the header that scrolls sideways.
- Score overview becomes a 3 × 2 grid of `ScoreBadge`s.
- `MetricCard`s stack 1 per row (or 2 per row if they fit).
- Evidence lists show 2 items, then "Show all evidence (n)".
- Key facts move to just below the Overview section.
- Price line moves under the project name, smaller.

### Empty and loading states

| State | What the user sees |
|---|---|
| Loading | Project header renders first (name, logo); sections show skeletons. |
| Category not scored yet | `ScoreBadge` shows "—" and the text "Not enough evidence to score yet." Never show 0. |
| Metric unavailable | `MetricCard` shows "No data" with the reason, e.g. "Source does not track this chain". |
| Only Level 1 (Announced) evidence | Evidence list shows the items with a note: "Announced only. Not yet counted as adoption." |
| No recent developments | "No developments in the last 30 days." |
| Conflicting sources | Small warning line: "Sources disagree on this number" with both sources linked. |

---

## 4. Comparison Page (`/compare/icp-vs-hbar`)

**Purpose:** compare two projects side by side so a beginner can see where each is stronger.

### Desktop layout (top to bottom)

| # | Section | Components | Content |
|---|---|---|---|
| 1 | Header | `SiteHeader` | |
| 2 | Comparison header | `ComparisonHeader`, `ProjectPicker` × 2, `SwapButton` | Two project slots with logo, name, category tag; "Change" picker on each; swap button |
| 3 | Score comparison | `ScoreComparisonRow` × 6 | One row per category: left score bar, category name in the middle, right score bar. The higher side is highlighted subtly (no red/green) |
| 4 | Category details | `ComparisonSection` × 4 (Adoption, Revenue, Tokenomics, Decentralization) | For each: 2–3 key metrics side by side using `MetricCard` pairs, one plain sentence summary per project, `SourceLink`s |
| 5 | Strengths & weaknesses | `StrengthWeaknessList` × 2 | Two columns, 3 strengths and 3 weaknesses per project |
| 6 | Type note | `InfoNote` | If the projects are different types, a short note: "These projects do different jobs, so compare with care." |
| 7 | Related | `ComparisonCard` × 3 | Other popular comparisons |
| 8 | Footer | `SiteFooter` | |

### Sketch

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ SimplyChain              Projects  Compare  Methodology  [🔍     ] │
├──────────────────────────────────────────────────────────────────────┤
│     ◯ Internet Computer (ICP)     ⇄     ◯ Hedera (HBAR)              │
│       [Layer 1]  Change ▾                 [Layer 1]  Change ▾        │
│                                                                      │
│   Scores                                                             │
│          ICP                                          HBAR           │
│     ▮▮▮▮▮▮▮░░░  7     Adoption               6  ▮▮▮▮▮▮░░░░            │
│     ▮▮▮▮▮░░░░░  5     Financial              4  ▮▮▮▮░░░░░░            │
│     ▮▮▮▮▮▮░░░░  6     Tokenomics             6  ▮▮▮▮▮▮░░░░            │
│     ▮▮▮▮▮▮▮▮░░  8     Development            6  ▮▮▮▮▮▮░░░░            │
│     ▮▮▮▮░░░░░░  4     Institutional          7  ▮▮▮▮▮▮▮░░░            │
│     ▮▮▮▮▮▮░░░░  6     Decentralization       4  ▮▮▮▮░░░░░░            │
│                                                                      │
│   Adoption                                                           │
│   ┌─────────────────────────┐        ┌─────────────────────────┐     │
│   │ Tx / day     0.0M       │        │ Tx / day     0.0M       │     │
│   │ Active users 0.0k       │        │ Active users 0.0k       │     │
│   │ One plain sentence.  ↗  │        │ One plain sentence.  ↗  │     │
│   └─────────────────────────┘        └─────────────────────────┘     │
│   Revenue · Tokenomics · Decentralization   … same pattern …         │
│                                                                      │
│   Strengths & weaknesses                                             │
│   ICP  + … + … + …   − … − …          HBAR  + … + … + …   − … − …    │
│                                                                      │
│   ⓘ Not financial advice. Scores explain fundamentals only.          │
├──────────────────────────────────────────────────────────────────────┤
│ About · Methodology · Disclaimer               Not financial advice  │
└──────────────────────────────────────────────────────────────────────┘
```

### Mobile differences

- Comparison header becomes a compact sticky bar: "ICP vs HBAR" with small logos, "Change" opens a sheet.
- Score comparison keeps the mirrored bar layout (it fits at 360px if the bars are short), category name above the bars.
- Metric pairs stay side by side in two narrow columns; long sentences move below both columns.
- Strengths & weaknesses become two tabs: "ICP" | "HBAR".

### Empty and loading states

| State | What the user sees |
|---|---|
| Loading | Header with both names first; score rows as skeletons. |
| Only one project chosen (`/compare`) | Left slot filled, right slot shows `ProjectPicker` with "Pick a project to compare". Below: popular comparisons. |
| Same project twice | "Pick two different projects." |
| One side missing a metric | That cell shows "No data" with reason; the other side still shows its value. Never hide the row. |
| Different project types | Show the `InfoNote` (section 6) near the top as well. |

---

## Reusable components

These appear on two or more pages and are good first candidates for the component library (roadmap phase 6).

| Component | Used on | What it is |
|---|---|---|
| `SiteHeader` / `SiteFooter` | All | Logo, nav, compact search; footer links + not-advice line |
| `SearchBar` | Home, Directory, Header | Search input with type-ahead `SearchSuggestions` (logo, name, ticker) |
| `ProjectCard` | Home | Logo, name, category, one line, mini scores |
| `ComparisonCard` | Home, Comparison | Two logos with "vs", link |
| `CategoryTag` | All | Small pill: Layer 1, DeFi, Oracle… |
| `ScoreBadge` | Home (mini), Profile, Comparison | One category score in a rounded square; states: scored, not scored ("—"), loading |
| `ScoreStrip` | Directory | Six tiny bars for the six categories in fixed order |
| `ScoreComparisonRow` | Comparison | Mirrored bars for one category, two projects |
| `EvidenceLevelTag` | Home, Profile | Pill for the five evidence levels (Announced → Revenue generating). Announced is visually weakest (grey outline); higher levels get stronger fill |
| `EvidenceList` / `EvidenceItem` | Profile, Comparison | Claim + `EvidenceLevelTag` + `SourceLink` + date |
| `SourceLink` | All data pages | Small "Source ↗" link with source name and access date on hover |
| `MetricCard` | Profile, Comparison | Label, value, optional small trend, `SourceLink`, "No data" state |
| `TrendChart` | Profile | Simple line chart, 12 months, no clutter |
| `DevelopmentItem` | Home, Profile | Headline, why it matters, evidence tag, date, source |
| `LastUpdated` | All data pages | "Updated 2h ago" in muted text |
| `DisclaimerNote` / `InfoNote` | Profile, Comparison | Small muted info line with ⓘ icon |
| `ProjectPicker` | Comparison | Search-driven picker for a project slot |
| `Skeleton` | All | Grey placeholder blocks for loading |
| `EmptyState` | All | Short message + one action link |

## Assumptions made in this draft

- Score scale is shown as **0–10** in sketches only as a placeholder. The real scale is still open in [03-scorecard.md](03-scorecard.md).
- Whether the directory shows an overall score is undecided, so the sketch uses a six-bar `ScoreStrip` instead.
- Comparisons are limited to **two** projects (open question in 02).
- No user accounts, so no watchlist buttons.
- "Methodology" appears in the nav, assuming the methodology page will be public (open question in 03).

## Open questions

- [ ] Which three mini scores (if any) should a `ProjectCard` show on the homepage?
- [ ] Should price appear on the profile header at all, or only in the directory? (Showing it small is the current assumption.)
- [ ] Should the comparison page show all six categories in detail, or the four listed in 02 (Adoption, Revenue, Tokenomics, Decentralization)? This draft shows six scores but four detail sections.
- [ ] Mobile: is a sideways tab strip the best section nav on the profile, or a "Jump to" dropdown?
