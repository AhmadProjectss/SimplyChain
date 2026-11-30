# Free data sources for SimplyChain

Desk research, accessed 2026-11-30. Companion to [03-scorecard.md](../03-scorecard.md) (six categories) and [04-research-pipeline.md](../04-research-pipeline.md) (data sources, open questions). Free tiers or no-cost access only.

## How this was checked (read first)

- This research session **could not open provider websites directly.** Direct page fetches to coingecko.com, defillama.com, docs.github.com, dune.com and tokenterminal.com failed (host blocked by the session's network settings). `curl` to api.llama.fi, docs.dune.com, ic-api.internetcomputer.org and the Hedera mirror node also failed. Only `api.github.com` was reachable.
- Instead, facts were taken from **web search results that quote the provider's own official pages** (the URL listed is the official page the text came from).
- Markers used below:
  - ✅ **verified**: the fact appears in text from the provider's own official page or docs (via search index). The page itself was not opened, so re-check before signing any contract.
  - ⚠️ **unverified**: only seen on third-party sites, sources disagree, or nothing official was found.
- Prices and limits change often. Several providers changed their free tiers during 2026 (Dune, CoinDesk Data, Messari). Re-check every row before building.

---

## 1. Data sources (free access)

### Summary table

| Source | Data | Free-tier limits | Key needed? | Terms / attribution | Best fit categories |
|---|---|---|---|---|---|
| **CoinGecko** (Demo plan) | Price, market cap, volume, supply, 1 year daily history | 10,000 calls/month, 100 calls/min ✅ (older docs say ~30/min ⚠️). Keyless public API: ~5 calls/min, "not for production" ✅ | Yes for Demo (free). No for keyless | **Attribution required** ✅. Commercial licence listed only on paid plans; Demo shows "Not included" ✅ | Price/market data, Tokenomics (supply) |
| **DeFiLlama** (free open API) | TVL, fees, revenue, DEX volume, stablecoins, yields | No key. Exact rate limit not confirmed ⚠️ (third-party figures: 10–200/min or ~500 per 5 min) | No | No attribution rule found ⚠️. Pro API (~$300/month, 1,000 req/min, 1M calls/month ✅; one official page shows $250 ⚠️) adds exclusive endpoints (token unlocks, bridges, treasuries) | Financial performance, Adoption (TVL) |
| **GitHub** REST / GraphQL | Commits, contributors, releases, issues, PRs, stars | REST: 60 req/hour unauthenticated ✅; 5,000/hour with a personal token ✅. GraphQL: 5,000 points/hour ✅. Secondary: 900 points/min REST, 2,000 points/min GraphQL ✅ | Optional (needed for useful volume) | GitHub Terms Section H governs API use; excessive use can get API access suspended ✅ (wording from archived 2017 version ⚠️). Do not share tokens to bypass limits ⚠️ | Development |
| **Dune** | SQL over on-chain data, community dashboards | **Free plan is now view-only: no monthly credits, no query execution, no API** ✅. New accounts: 7-day trial, 2,500 credits ✅ | API needs paid plan or trial ✅ | Paid only for API | Adoption, Financial (only if paid) |
| **Token Terminal** | Standardised revenue, fees, P/S, active users | Free plan: MCP access, Sheets/Excel plugin, CSV exports, no REST API ✅. API plan is custom priced (250,000 req/day) ✅ | API: paid only | Contact sales for API ✅ | Financial performance (paid) |
| **CoinPaprika** | Price, market cap, supply, exchanges, events | 20,000 calls/month ✅ | No (keyless free endpoints) ✅ | Free tier described as **personal and non-commercial** ✅; terms say commercial use only on plans other than "Free" ⚠️ (seen via search summary) | Price/market data (non-commercial) |
| **CoinCap** (API 3.0) | Price, market cap, assets, markets | 500 credits/month, 5 req/min ✅ | Yes (free key) ✅ | No API-specific commercial or attribution rule found; only general 2021 Terms ⚠️ | Price/market data (very small) |
| **Messari** | Asset profiles, metrics, research, token unlocks | **Unclear.** Docs say limits vary by tier, numbers not visible ✅; third-party reports say free API removed in 2026 ⚠️ | Yes | Token unlocks / news need Enterprise ✅ | Tokenomics (if access) |
| **CoinDesk Data** (ex-CryptoCompare) | Price, OHLCV, exchange data, indices | **Free API tier retired 21 May 2026**; accounts without a subscription lose API access ✅ | Paid only | Sales-led pricing ⚠️ | Not usable for free |
| **Etherscan** API V2 | Ethereum (and other EVM chains) txs, balances, token holders, contract source | 3 calls/sec, 100,000 calls/day, selected chains only ✅ (older pages say 5/sec ⚠️) | Yes (free key) | Free plan: **"Personal & Research use"**; "Commercial Application use" starts at Advanced plan ✅. Attribution ("Powered by Etherscan APIs" or link back) required except private use ✅ | Adoption (EVM), Tokenomics (holders) |
| **ICP dashboard APIs** (ic-api.internetcomputer.org, metrics-api) | ICP nodes, subnets, canisters, proposals, cycle burn, tx rate; ICRC/Ledger/SNS APIs | No published limits found ⚠️ | No key mentioned ⚠️ | No licence/terms found ⚠️ | Adoption, Decentralization, Tokenomics (ICP only) |
| **Hedera mirror node** REST | Accounts, transactions, tokens, nodes, staking | Free public node ✅. 100 rps throttle stated for gRPC; REST limit not confirmed ⚠️. Default query window last 60 days ✅. "Not for production" (2021 note) ✅ | No | Free to use ✅; no uptime guarantee ✅ | Adoption, Decentralization (nodes), Tokenomics (HBAR only) |
| **Santiment** (SanAPI free) | Social, on-chain, dev-activity metrics | 1,000 calls/month, 500/hour, 100/min ✅. Historical data limited, last 30 days hidden on restricted metrics ✅ (1 vs 2 years: pages disagree ⚠️) | Yes | Some metrics blocked on Free ✅ | Development, Adoption (limited) |
| **Electric Capital Crypto Ecosystems** | Taxonomy mapping ecosystems to GitHub repos | Open dataset on GitHub (no rate limit beyond GitHub) | No | **MIT with attribution**: must show source name, link and logo ⚠️ (README via search). Open Dev Data: data CC BY 4.0, code MIT ⚠️ | Development (which repos belong to a project) |
| **L2BEAT** | Rollup TVS, risk, stage, activity | No official API docs found ⚠️ | ⚠️ | Website terms: no accuracy guarantee ✅; no data licence found ⚠️ | Decentralization (L2 stages), Adoption (L2) |
| **Nakaflow / Chainspect / Edinburgh EDI** | Nakamoto coefficient estimates | No official API docs found ⚠️ | ⚠️ | ⚠️ | Decentralization |
| **Artemis** | Fundamentals across chains/apps | Free plan lists 100,000 "ART calls"/month ✅, but whether the API is in the free plan is unclear ⚠️; API is "Contact Sales" ✅ | ⚠️ | ⚠️ | Adoption, Financial (if access) |

### Per-source notes and citations

All URLs accessed 2026-11-30. Pages were read through search-engine excerpts, not opened directly (see "How this was checked").

**CoinGecko**
- ✅ Demo: $0, 10k call credits/month, 100 req/min, 1 year daily history, attribution required. https://www.coingecko.com/en/api/pricing and https://www.coingecko.com/en/api/pricing.md
- ⚠️ Conflict: an older comparison table and rate-limit doc show 30/min for Demo. https://docs.coingecko.com/docs/common-errors-rate-limit.md
- ✅ Commercial licence is listed for Basic, Analyst, Lite, Pro, Pro+; Demo licence cell "Not included". https://www.coingecko.com/en/api/pricing.md
- ✅ Keyless public API: ~5 calls/min shared per IP, not suitable for production. https://docs.coingecko.com/docs/keyless-public-api
- ✅ Public display in products with attribution, redistribution and white-label need enterprise/custom licence. https://www.coingecko.com/en/api/enterprise/data-license
- ✅ API Terms (dated 5 Sept 2025): licence scope depends on the plan you pick. https://www.coingecko.com/en/api_terms
- ✅ Every call (including errors) counts toward limits. https://docs.coingecko.com/docs/errors-and-rate-limits

**DeFiLlama**
- ✅ Free open API at api.llama.fi, no auth. https://defillama.com/llms-full.txt, https://api-docs.defillama.com/
- ✅ Pro: $300/month or $3,000/year, 1,000 req/min, 1M calls/month, $0.60 per extra 1,000 calls. https://defillama.com/pro-api
- ⚠️ Price conflict: subscribe page shows $250/month. https://defillama.com/subscribe
- ⚠️ Free rate limit not confirmed on an official page (third-party: https://skillselion.com/skills/agiprolabs/claude-trading-skills/defillama-api).
- ⚠️ No official attribution or commercial-use clause found. Check https://defillama.com terms before launch.

**GitHub**
- ✅ 60 req/hour unauthenticated (per IP); authenticated personal limit 5,000/hour; secondary limits 900 points/min REST. https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- ✅ GraphQL 5,000 points/hour per user; 2,000 points/min. https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
- ✅ Unauthenticated limits tightened in 2025 because of scraping. https://github.blog/changelog/2025-05-08-updated-rate-limits-for-unauthenticated-requests/
- ✅ API use governed by Terms of Service Section H; API collection is not "scraping" under Acceptable Use. https://docs.github.com/en/site-policy/github-terms/github-terms-of-service, https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies
- Live check: `api.github.com/rate_limit` responded from this session, but through an authenticated proxy (showed 15,000/hour), so it does not reflect a normal free token.

**Dune**
- ✅ Free is view-only: no monthly credits, no query execution, no API access. API requires trial or paid plan. 7-day trial with 2,500 credits. https://docs.dune.com/learning/how-tos/pricing-faqs, https://docs.dune.com/api-reference/overview/billing
- ✅ Credits explained: https://docs.dune.com/resources/credits-billing/how-credits-work
- ⚠️ Change date (21 July 2026) and paid prices (Analyst ~$65–75/month, Plus ~$349–399/month) only from press/aggregators. https://cryptobriefing.com/dune-free-plan-view-only-access/
- ⚠️ dune.com/pricing did not load.

**Token Terminal**
- ✅ Free plan: MCP access, Sheets/Excel plugin, CSV exports, team access. API plan: custom price, REST API to all data, 250,000 req/day, startup discounts. https://tokenterminal.com/pricing
- ⚠️ Pro ~$350/user/month only from aggregators. https://www.costbench.com/software/onchain-analytics/token-terminal/
- ⚠️ Whether free MCP/CSV data may be shown in a commercial public product: not found.

**CoinPaprika**
- ✅ Free $0, 20,000 calls/month, keyless free base URL https://api.coinpaprika.com/v1. https://docs.coinpaprika.com/api-plans
- ✅ Free tier "for personal and non-commercial projects". https://coinpaprika.com/api/pricing/
- ⚠️ API Terms say commercial use only for non-Free plans (seen in search summary). https://coinpaprika.com/api-terms-of-use/
- ⚠️ CoinPaprika's own blog claims free includes commercial rights, which conflicts with the pricing page. Treat free as non-commercial.

**CoinCap**
- ✅ Free: 500 credits/month, 5 req/min, key included, REST only; Builder $24/month (annual rate). https://splash.coincap.io/
- ⚠️ Only general Terms (March 2021) found; no API commercial/attribution clause. https://static.coincap.io/documents/terms_of_service.pdf

**Messari**
- ✅ Two-tier rate limits; per-endpoint limits by subscription in endpoint docs (values not visible). https://docs.messari.io/reference/rate-limits, https://docs.messari.io/api-reference/permissions
- ✅ News / Token Unlocks need Enterprise. https://docs.messari.io/api-reference/permissions
- ⚠️ 2026 plan changes (free/self-serve retired or renamed, APIs dropped from plans) only from trackers. https://pricingsaas.com/companies/messari

**CoinDesk Data (CryptoCompare)**
- ✅ Free API tier retired; no-subscription accounts lose API access from 21 May 2026. https://data.coindesk.com/blogs/changes-to-coindesk-data-indices-api-free-tier-access
- ⚠️ The blog title mentions "indices API"; whether every CoinDesk Data API lost its free tier is not fully confirmed.

**Etherscan**
- ✅ Free: 3 calls/sec, 100,000/day, selected chains; daily reset 00:00 UTC; no overage. https://docs.etherscan.io/rate-limits, https://etherscan.io/api/pricing
- ✅ Free/Lite/Standard = "Personal & Research use"; "Commercial Application use" = Advanced and higher. Attribution required except private use. https://etherscan.io/apiterms
- ⚠️ 5 calls/sec still shown on older pages. https://docs.etherscan.io/support/rate-limits

**ICP (Internet Computer)**
- ✅ IC API at ic-api.internetcomputer.org/api/v3/ (Swagger at /api/v3/swagger); Metrics API at metrics-api.internetcomputer.org/api/v1/ (cycle burn, transaction rate); also ICRC, Ledger, SNS APIs. https://docs.internetcomputer.org/references/ic-dashboard-api/
- ⚠️ v4 endpoints, link to dashboard.internetcomputer.org, rate limits and licence: not found on an official page.

**Hedera mirror node**
- ✅ Public mainnet mirror node is free to use; no uptime guarantee; not for production (2021). https://hedera.com/blog/now-available-public-mainnet-mirror-node-managed-by-hedera.md
- ✅ 100 rps throttle on the public mainnet mirror node (gRPC HCS page). https://docs.hedera.com/reference/hcs-api
- ✅ REST reference and Swagger. https://docs.hedera.com/reference/rest-api
- ✅ Hedera-operated node applies a default 60-day time window. https://docs.hedera.com/networks/release-notes/mirror-node
- ⚠️ Current hostname (mainnet.mirrornode.hedera.com vs mainnet-public...) and REST rate limit not confirmed.

**Santiment**
- ✅ Free API: 1,000 calls/month, 500/hour, 100/min; Pro 5,000/month; Max 80,000/month. https://academy.santiment.net/products-and-plans/sanapi-plans
- ✅ Restricted metrics and history limits on Free (e.g. mvrv_usd_1d blocked). https://academy.santiment.net/sanapi/historical-and-realtime-data-restrictions/
- ⚠️ 1 year vs 2 years of history: two official pages disagree.

**Electric Capital**
- ✅ Taxonomy repo: https://github.com/electric-capital/crypto-ecosystems
- ⚠️ Licence "MIT with attribution" (source name, link, logo): from README text via search, LICENSE file not opened.
- ⚠️ Open Dev Data: data CC BY 4.0, code MIT. https://electriccapital.substack.com/p/announcing-open-dev-data
- ✅ Report methodology: open-source repos only, so it undercounts. https://www.developerreport.com/about

**L2BEAT**
- ✅ Website terms: no guarantee of availability or accuracy. https://l2beat.com/terms-of-service
- ⚠️ No official API docs; third parties mention l2beat.com/api/scaling/summary.

**Nakamoto coefficient sources**
- ⚠️ No official Nakaflow API or methodology page found. Values differ by tracker (e.g. Solana 18 on Chainspect vs 10 on Nakaflow, 2026 article). https://thriveinmarkets.com/market-insights/top-blockchains-by-nakamoto-coefficient-2026-07/
- ✅ Edinburgh EDI Dashboard defines the metric (min. entities controlling >50%). https://blockchainlab.inf.ed.ac.uk/edi-dashboard/consensus

**Artemis**
- ✅ Free plan 100,000 "ART calls"/month (Terminal features); API product says "Contact Sales". https://www.artemisanalytics.com/pricing, https://www.artemisanalytics.com/products/api
- ⚠️ Whether free plan includes the API: unclear.

---

## 2. Recommended free starter stack

Goal: build and test the MVP with zero data cost, while knowing what must change before charging money.

| Need | Use (free) | Why | Risk / limit |
|---|---|---|---|
| **Price, market cap, supply** | CoinGecko Demo (main) + CoinPaprika (cross-check) | Widest coverage; 10k calls/month is enough if we cache prices (e.g. refresh every 5–15 min for a small coin list) | Both free tiers are **not commercial**. CoinGecko needs attribution. Before monetizing: CoinGecko Basic or higher (commercial licence) |
| **Adoption** (usage, users) | DeFiLlama (TVL, DEX volume), chain-native APIs (ICP dashboard, Hedera mirror node), Etherscan for EVM tokens | Direct, chain-level numbers count as Level 4 evidence | Etherscan free = personal/research only. ICP/Hedera have no stated SLA. Active-user counts across chains are hard for free; Dune or Token Terminal would need paid plans |
| **Financial performance** (fees, revenue) | DeFiLlama free fees/revenue endpoints | Only good free source for fees and revenue | Some data moved to Pro. Free rate limit and terms unconfirmed. Token Terminal (standardised P/S, earnings) needs a custom-priced API plan; its free CSV/Sheets export could help manual research only |
| **Tokenomics** (supply, inflation, utility) | CoinGecko (circulating/total/max supply), chain APIs (ICP Ledger/SNS, Hedera tokens), project docs | Supply comes free; inflation can be computed from supply history | Token unlock schedules are mostly paid (DeFiLlama Pro, Messari Enterprise). Utility is qualitative: from project docs, treated as Level 1 until shown in usage |
| **Development** | GitHub API (with a free token) + Electric Capital Crypto Ecosystems (repo lists) | 5,000 req/hour is plenty for weekly scans; taxonomy tells us which repos belong to which project | Must give Electric Capital attribution (name, link, logo). Commit counts can be gamed; explain this to users |
| **Institutional adoption** | No good free API. Use official announcements + on-chain proof (DeFiLlama, explorers) | Matches evidence levels in 03: press release = Level 1 until on-chain data shows use | Manual review needed. Paid sources won't fix this much either |
| **Decentralization** | Chain APIs (ICP nodes/subnets, Hedera nodes), L2BEAT (for L2s, via website), Nakamoto coefficient trackers as secondary | Node counts and stake spread come from official chain data | L2BEAT and Nakaflow have no documented API or data licence; values differ by tracker, so always cite tracker and date |

**Key risks**
1. **Commercial use.** CoinGecko Demo, CoinPaprika Free and Etherscan Free are not licensed for commercial apps. Fine for a prototype or a free beta; must upgrade before monetizing.
2. **Attribution.** CoinGecko, Etherscan and Electric Capital require visible credit. Plan a "Data sources" footer and per-metric source labels from day one (this also satisfies the "source + date" rule in 03/04).
3. **Free tiers are shrinking.** Dune, CoinDesk Data and (probably) Messari removed free API access in 2026. Design a data layer that can swap providers.
4. **No SLAs.** Public chain endpoints (Hedera, ICP) give no uptime guarantee. Cache results and show "last updated".

**What will likely need a paid plan later**
- CoinGecko Basic or higher (commercial licence, more calls).
- DeFiLlama Pro (~$300/month) if we need token unlocks, more fee data or higher limits.
- Etherscan Advanced (commercial use) if we show explorer data in a paid product.
- Token Terminal API (custom price) for standardised financial metrics across many projects.
- Dune paid plan (Analyst / Plus) for custom on-chain queries via API.

---

## 3. Open questions this settles

**"Which sources are free and which are paid? Token Terminal and Dune may need paid plans."** (04)
- **Free and usable now:** CoinGecko Demo, DeFiLlama open API, GitHub API, CoinPaprika, CoinCap (tiny), Etherscan free key, ICP dashboard APIs, Hedera mirror node, Santiment free (small), Electric Capital taxonomy.
- **Paid for API access:** Token Terminal (free plan has no REST API; API is custom priced) and Dune (free plan became view-only, no API). Both confirmed. Also paid now: CoinDesk Data/CryptoCompare (free API retired May 2026), and Messari API (unclear, likely paid).
- **Free but not for commercial use:** CoinGecko Demo, CoinPaprika Free, Etherscan Free. These are "free for now", not "free forever" if SimplyChain makes money.

**Partly settles "How often does each source get refreshed?"** (04)
- Limits set a ceiling: CoinGecko Demo (10k calls/month) supports price updates every few minutes only for a small, cached coin list. GitHub (5,000/hour) easily supports daily or weekly dev scans. Santiment free (1,000/month) suits weekly checks only. Final refresh policy is still a product decision.

**Supports 03's "Sources: a link and date for every piece of evidence"**: attribution rules from CoinGecko, Etherscan and Electric Capital make visible source labels a requirement, not just a nice-to-have.

---

## 4. Things I could not verify

- Any page opened directly: all provider sites were blocked in this session; facts come from search excerpts of official pages.
- CoinGecko Demo rate limit: 100/min (pricing page) vs 30/min (older docs).
- CoinGecko exact Demo attribution wording and whether Demo allows any commercial use (Terms text not seen).
- DeFiLlama free API rate limit, attribution rule and commercial terms; Pro price ($300 vs $250).
- Dune paid plan prices and the exact date the free plan changed (dune.com/pricing did not load).
- Token Terminal Pro price and whether free MCP/CSV data may be used in a public commercial product.
- CoinPaprika commercial terms beyond the pricing page wording; attribution rule.
- CoinCap API commercial-use and attribution terms (only 2021 general terms found).
- Messari current free tier and API access in late 2026.
- Whether all CoinDesk Data APIs (not just indices) lost their free tier.
- Etherscan per-second limit (3 vs 5) and which chains are in the free tier.
- ICP API rate limits, licence, v4 status.
- Hedera REST rate limit and current public hostname.
- Santiment free history depth (1 vs 2 years).
- Electric Capital LICENSE file text (seen only via README excerpt).
- L2BEAT API existence and data licence; Nakaflow API and methodology.
- Artemis: whether the free plan includes API access.
- GitHub current Terms Section H wording (excerpt came from an archived version); GitHub free-token limit could not be tested live because the session's proxy adds its own authentication.
