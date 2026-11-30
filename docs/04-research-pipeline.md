# 04 — AI-Powered Research & Data Collection

Goal: automate part of the research process without sacrificing accuracy.

> AI assists research. It must not invent information or blindly trust project announcements.

## Data sources

| Source | Information | Notes |
|---|---|---|
| CoinGecko | Price, market cap, supply | |
| DeFiLlama | TVL, fees and revenue | |
| Token Terminal | Financial metrics | Check API pricing and access |
| GitHub | Development activity | |
| Dune | Blockchain analytics | Check API pricing and query costs |
| Official project websites | Announcements, documentation, developments | Primary sources, but treat claims as Level 1 until verified |

## Pipeline steps

1. **Collect** information from the sources above.
2. **Identify** relevant developments.
3. **Summarize** them in simple language.
4. **Explain** why each development matters.
5. **Preserve** the original source and date.
6. **Flag** claims that need verification.

```
Sources ──► Collect ──► Identify relevant ──► Summarize + explain why it matters
                                                     │
                                                     ▼
                                     Attach source + date, classify evidence level
                                                     │
                                                     ▼
                                     Flag unverified claims ──► Review ──► Publish
```

## Rules for the AI

- Every generated statement must be traceable to a stored source.
- Never upgrade an evidence level (see [03-scorecard.md](03-scorecard.md#evidence-levels)) without supporting data.
- Clearly separate *facts* (metrics, dates) from *interpretation* (why it matters).
- When sources conflict or are missing, say so instead of guessing.

## Open questions

- [ ] Is there a human review step before publishing, and for which content (all of it, or only flagged items)?
- [ ] How often does each source get refreshed (prices every few minutes, developments daily, scores weekly)?
- [ ] Which LLM provider do we use, and what is the monthly cost budget?
- [ ] Which sources are free and which are paid? Token Terminal and Dune may need paid plans.
- [ ] Do we need X/Twitter, Discord or blog feeds for "latest developments"?
