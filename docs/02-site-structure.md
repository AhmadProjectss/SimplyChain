# 02 — Site Structure

## Sitemap

```
/                          Homepage
/projects                  Crypto directory
/projects/:slug            Individual project profile   (e.g. /projects/icp)
/compare/:slugA-vs-:slugB  Project comparison           (e.g. /compare/icp-vs-hbar)
```

Pages likely needed later, not yet designed: About / Methodology, Disclaimer, Search results.

---

## 1. Homepage

**Purpose:** get users to a project, or a comparison, as fast as possible.

| Section | Content |
|---|---|
| Search | Find a cryptocurrency by name or ticker |
| Featured projects | Hand-picked or high-interest profiles |
| Latest developments | Recent, sourced updates across projects |
| Popular comparisons | e.g. ICP vs HBAR |

## 2. Crypto Directory

**Purpose:** browse and discover projects.

- Browse all projects
- Search and filter by category (e.g. Layer 1, DeFi, Oracles, Storage)
- Basic market information per row (price, market cap, category, maybe overall score)
- Each row links to the project profile

## 3. Individual Project Profile ⭐

**The most important page on the platform.** ICP is the first design example.

| Section | What it answers |
|---|---|
| Overview | What does this project actually do? |
| Real-world adoption | Is it being used? By whom? |
| Revenue & financial performance | Does it generate fees or revenue? |
| Tokenomics & token utility | What is the token for? Supply and inflation |
| Development activity | Is it being actively built? |
| Institutional adoption | Real integrations, not just announcements |
| Decentralization | Who controls the network? |
| Risks & weaknesses | What could go wrong? |
| Latest developments | Recent sourced news, with why it matters |

Each section shows the relevant [scorecard](03-scorecard.md) score, a plain-language explanation, and the evidence behind it.

## 4. Project Comparison

**Purpose:** compare two projects side by side, e.g. ICP vs HBAR.

- Compare adoption
- Compare revenue
- Compare tokenomics
- Compare decentralization
- Highlight each project's strengths and weaknesses

## Open questions

- [ ] What is the category list for the directory?
- [ ] Can a comparison include more than two projects?
- [ ] Do users need accounts at launch? (Watchlists in the [business model](07-business-model.md) would need them.)
- [ ] What is the source of "Latest developments" on the homepage: AI pipeline output, manually curated, or both?
