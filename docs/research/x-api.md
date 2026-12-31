# Using the X (Twitter) API for project news

*Checked December 2026 on docs.x.com. X says prices can change: check the [pricing page](https://docs.x.com/x-api/getting-started/pricing) before buying credits.*

## Why we'd want it

Many projects announce upgrades, launches and partnerships on X first, and some barely post on their blog. Today only 21 of the 70 covered projects have a blog feed we can read. Reading each project's **official X account** would fill that gap for This week, Upcoming and Latest developments.

## How pricing works now

There is **no free tier and no monthly plan** any more. The old Free/Basic/Pro tiers were replaced by pay-per-use. You buy credits up front, and each call uses some of them.

| What | Price |
|---|---|
| Reading a post | **$0.005** per post returned |
| Looking up a user (e.g. turning `@solana` into an id) | $0.010 per user |
| Reading your own account's data | $0.001 per item |
| Posting a tweet | $0.015 (a post with a link: $0.20) |

Useful rules:

- **The same post is billed once per day.** Fetching it again before midnight UTC is free; fetching it again the next day is charged again.
- **Failed requests aren't billed.** Only successful responses that return data are charged.
- **Cap:** 3 million post reads a month on pay-per-use. Far above anything we need.
- **Spending limit:** you can set a maximum spend per billing cycle in the Developer Console. When it's reached, requests are blocked until the next cycle, so there are no surprise bills. Auto-recharge is optional; leave it off.
- **Starting credits:** X is rolling out up to **$70 of free credits** for new accounts:
  - $20 for the first credit purchase with a card;
  - up to $50 matching the first auto-recharge.

  They expire after 3 months.

## What it would cost us

**Plan:** read the official account of each covered project once a week, for the posts of the last 7 days. Skip replies and reposts.

- **One time:** look up 70 account ids, 70 × $0.01 = **$0.70**. Save the ids in our project data so we never pay for this again.
- **Weekly:** projects post roughly 5–25 original posts a week. Say 15 on average: 70 × 15 = 1,050 posts × $0.005 ≈ **$5 a week, about $20–25 a month**.
- **Ways to spend less:**
  - **Top 25 projects only:** about $8/month.
  - **`since_id`:** fetch only posts newer than last week's newest, so nothing is read twice.
  - **Cap `max_results`** per account, for example the 20 newest.
  - Running daily instead of weekly doesn't cost more, as long as each post is read only once (`since_id`).

**Suggestion:** start with the top 25 projects and a $10 monthly spending limit. Widen it if the highlights get clearly better.

## Getting set up (your part)

These steps involve your account and payment, so you do them yourself:

1. Go to the **Developer Console**: [console.x.com](https://console.x.com). Sign in with an X account (a separate one for SimplyChain is a good idea).
2. Sign up for developer access, then create a **Project** and an **App** inside it. Describe the use plainly: "Reads public posts from official crypto project accounts once a week to summarize their news on a research website. No posting, no user data."
3. In the app's **Keys and tokens**, copy the **Bearer Token**. That's all we need: we only read public posts.
4. **Billing:** buy a small amount of credits, for example $10. In the billing settings, set a **spending limit** and leave auto-recharge off.
5. Add the token in two places. Never put it in a commit or a chat:
   - `apps/web/.env.local` as `X_BEARER_TOKEN=...` (for local runs);
   - GitHub → repo → Settings → Secrets and variables → Actions → **New repository secret**: `X_BEARER_TOKEN`.

To check the token works (PowerShell, with the token in an environment variable):

```powershell
curl.exe -H "Authorization: Bearer $env:X_BEARER_TOKEN" "https://api.x.com/2/users/by/username/solana"
```

That one call costs $0.01.

## How it would plug into the code (my part)

1. **Project data:** add each project's official X handle and numeric id to the coverage data (`lib/coins/` profiles), next to the blog feed and GitHub repo. Fill the ids once with a small script (70 user lookups).
2. **New collector `lib/news/x.ts`:**
   - Calls `GET https://api.x.com/2/users/{id}/tweets?exclude=replies,retweets&start_time=…&max_results=…&tweet.fields=created_at`, plus `since_id` saved from the last run.
   - Turns each post into the same `Candidate` shape that blog posts and releases use, with `kind: "x"`, source label "Official X account" and a link to the post.
   - Rate limit: 10,000 requests per 15 minutes per app, far more than 70 calls need.
3. **Only the weekly GitHub Actions job calls X**, never the website itself, so visitors can't run up the bill. The results are saved to Neon and `weekly.json` like everything else.
4. **Claude does the filtering**, as it already does for blogs:
   - The judge picks real developments and skips memes, giveaways, event promos and reposted market news. The new relevance rule (posts must be about the project itself) applies here too.
   - Without the Claude key, X posts would be skipped. Raw tweets aren't good enough to show without that filter.
5. **Methodology page:** add "Official X accounts" to the sources list.
6. Without `X_BEARER_TOKEN` the job runs exactly as today. X is an optional extra source.

## Other options considered

- **Scraping X or using unofficial "free Twitter API" services:** against X's terms, unreliable, and a bad look on a resume project. No.
- **Nitter/RSS bridges:** mostly shut down, and they break often.
- **Doing nothing:** the blogs and GitHub releases we already read cover the big announcements for most top projects. X mainly helps projects without a blog feed.

## Sources

- [X API pricing](https://docs.x.com/x-api/getting-started/pricing)
- [How billing works and the post cap](https://docs.x.com/x-api/fundamentals/post-cap)
- [Free credits](https://docs.x.com/x-api/getting-started/free-credits)
- [Make your first request](https://docs.x.com/make-your-first-request)
- [User posts timeline](https://docs.x.com/x-api/posts/timelines/introduction)
- [Recent search](https://docs.x.com/x-api/posts/search/introduction)
- [Rate limits](https://docs.x.com/x-api/fundamentals/rate-limits)
