# 04 — AI-Powered Research & Data Collection

Goal: automate part of the research process without sacrificing accuracy.

> AI assists research. It must not invent information or blindly trust project announcements.

## Data sources

> Free-tier research done 2026-11-30. Full notes, citations and the list of unverified items: [research/free-data-sources.md](research/free-data-sources.md). Provider pages could not be opened directly in that session, so facts come from search excerpts of official pages. ⚠️ = unverified. Re-check limits before building; several free tiers changed in 2026.

| Source | Information | Free access (as of 2026-11-30) | Key? | Terms to watch | Scorecard fit |
|---|---|---|---|---|---|
| CoinGecko (Demo) | Price, market cap, volume, supply | 10,000 calls/month, 100/min (older docs say 30/min ⚠️) | Free key | **Attribution required. No commercial licence on Demo** | Market data, Tokenomics |
| DeFiLlama (open API) | TVL, fees, revenue, DEX volume | Free, no key. Rate limit not confirmed ⚠️. Pro ~$300/month | No | No attribution/commercial rule found ⚠️ | Financial performance, Adoption |
| GitHub API | Commits, contributors, releases | 60 req/hour without token; 5,000/hour with free token; GraphQL 5,000 points/hour | Optional | GitHub ToS Section H | Development |
| Dune | SQL over on-chain data | **Free plan is view-only: no queries, no API.** 7-day trial only | Paid | Paid for API | Adoption, Financial (paid only) |
| Token Terminal | Standardised revenue, fees, users | **No free REST API.** Free plan: CSV export, Sheets plugin, MCP. API is custom priced | Paid | Contact sales | Financial performance (paid) |
| CoinPaprika | Price, market cap, supply | 20,000 calls/month | No | **Free tier: personal / non-commercial** | Market data (cross-check) |
| CoinCap | Price, market cap | 500 credits/month, 5/min | Free key | Terms unclear ⚠️ | Market data (tiny) |
| Messari | Profiles, metrics, unlocks | Unclear; likely no free API in 2026 ⚠️ | Yes | Unlocks need Enterprise | Tokenomics (if access) |
| CoinDesk Data (ex-CryptoCompare) | Prices, OHLCV, indices | **Free API retired 21 May 2026** | Paid | Sales-led | Not usable for free |
| Etherscan API V2 | EVM transactions, holders, contracts | 3 calls/sec, 100,000/day | Free key | **Free = personal & research use; attribution required** | Adoption (EVM), Tokenomics (holders) |
| ICP dashboard APIs (ic-api / metrics-api) | Nodes, subnets, canisters, cycle burn, tx rate, governance | Free; limits not published ⚠️ | No ⚠️ | No licence found ⚠️ | Adoption, Decentralization, Tokenomics (ICP) |
| Hedera mirror node (REST) | Accounts, transactions, tokens, nodes, staking | Free public node; default 60-day window; no uptime guarantee | No | Free to use | Adoption, Decentralization, Tokenomics (HBAR) |
| Santiment (free) | Social, on-chain, dev metrics | 1,000 calls/month; some metrics blocked | Free key | Restricted history | Development, Adoption (limited) |
| Electric Capital Crypto Ecosystems | Which GitHub repos belong to which project | Open dataset on GitHub | No | MIT with attribution (name, link, logo) ⚠️ | Development |
| L2BEAT | Rollup risk, stages, activity | No documented API ⚠️ | ⚠️ | No data licence found ⚠️ | Decentralization (L2s) |
| Nakamoto coefficient trackers (Nakaflow, Chainspect, Edinburgh EDI) | Decentralization estimates | No documented API ⚠️ | ⚠️ | Values differ by tracker | Decentralization (secondary) |
| Artemis | Cross-chain fundamentals | Free plan exists; API is "contact sales" ⚠️ | ⚠️ | ⚠️ | Adoption, Financial (if access) |
| Official project websites | Announcements, documentation, developments | Free | No | | Primary sources, but treat claims as Level 1 until verified |

## Recommended free starter stack

For building and testing the MVP at zero data cost.

| Need | Free source(s) | Main limit |
|---|---|---|
| Price, market cap, supply | CoinGecko Demo, cross-checked with CoinPaprika | Not licensed for commercial use; cache prices |
| Adoption | DeFiLlama (TVL), chain-native APIs (ICP dashboard, Hedera mirror node), Etherscan for EVM chains | Cross-chain active-user counts are hard for free |
| Financial performance | DeFiLlama fees/revenue | Some data is Pro-only; terms unconfirmed |
| Tokenomics | CoinGecko supply, chain APIs, project docs | Unlock schedules are mostly paid |
| Development | GitHub API with a free token + Electric Capital repo list | Must credit Electric Capital |
| Institutional adoption | Official announcements, then on-chain proof | No API for this; manual review |
| Decentralization | Chain-native APIs; trackers as secondary, always cited with date | Trackers disagree |

**Before SimplyChain makes money:** CoinGecko Demo, CoinPaprika Free and Etherscan Free are not licensed for commercial use. Budget for at least a CoinGecko paid plan. DeFiLlama Pro, Token Terminal API and a Dune paid plan are "later, if needed".

**Design implications:**
- Show a visible source label on every metric and a "Data sources" credit in the footer. Attribution rules (CoinGecko, Etherscan, Electric Capital) require it, and it matches our "source and date" rule.
- Keep providers behind a swappable data layer: free tiers changed a lot in 2026.
- Cache everything and show "last updated": public chain endpoints have no uptime guarantee.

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
- [ ] How often does each source get refreshed (prices every few minutes, developments daily, scores weekly)? *Partly informed: CoinGecko Demo's 10,000 calls/month allows refreshes every few minutes only for a small, cached coin list; GitHub's 5,000/hour easily covers daily dev scans.*
- [ ] Which LLM provider do we use, and what is the monthly cost budget?
- [x] Which sources are free and which are paid? Token Terminal and Dune may need paid plans. → *Answered (2026-11-30): Token Terminal and Dune both need paid plans for API access. CoinDesk Data has no free API. CoinGecko, CoinPaprika and Etherscan are free but not for commercial use. See [the starter stack](#recommended-free-starter-stack).*
- [ ] Which paid plan do we take first, and when (CoinGecko commercial licence is the likely first)?
- [ ] Do we need X/Twitter, Discord or blog feeds for "latest developments"?
