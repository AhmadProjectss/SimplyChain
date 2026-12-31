# Hosting SimplyChain: the 3 best options

*Checked December 2026. Prices change, so confirm on each pricing page before paying.*

## What the site needs

- **Next.js 16 with `cacheComponents` and `"use cache"`.** Pages are built from cached API calls (CoinGecko, DeFiLlama, GitHub, Blockchair), refreshed every few minutes to a few hours. The host has to support this caching well, or every visit calls the APIs again and hits their free limits.
- **Neon Postgres** for the weekly data. It's already set up and works from any host.
- **The weekly job runs in GitHub Actions**, not on the host. The host only serves pages.
- **Low traffic at the start**, a portfolio project with no ads or payments. Free, or a few dollars a month.

## Recommendation

| | 1. Vercel | 2. Cloudflare Workers | 3. Railway |
|---|---|---|---|
| Cost | **Free** (Hobby) · $20/month Pro | Free · **$5/month** paid | **$5/month** (includes $5 of usage) |
| Next.js 16 caching | Built by the Next.js team: works as is | Needs the OpenNext adapter plus a cache store (R2/KV) | Works as is: runs `next start` like your PC does |
| Setup effort | ~10 minutes, no code changes | An afternoon: adapter, config, testing | ~20 minutes, no code changes |
| Sleeps when idle? | No | No | No (always on) |
| Catch | Hobby is for **non-commercial** use only | 3 MiB app size limit on the free plan (10 MiB paid); some Next.js features lag | One server in one region; you pay if usage passes $5 |

### 1. Vercel Hobby: start here (free)

- Made by the company behind Next.js, so `cacheComponents`, `"use cache"`, images and streaming all work without changes.
- Free Hobby plan: personal, **non-commercial** use. A portfolio site with no ads, payments or company behind it fits.
- If SimplyChain ever makes money (ads, affiliate links, a paid plan), move to **Pro at $20/month per member**. That includes $20 of usage.
- Every push to `main` deploys by itself, including the weekly bot commit. Preview links for each PR are handy to show on a resume.
- **Steps:**
  1. vercel.com → sign in with GitHub → **Add New → Project** → import `SimplyChain`.
  2. Set **Root Directory** to `apps/web`.
  3. Add the environment variables from `apps/web/.env.vercel`. Use the pooled `DATABASE_URL` (the `-pooler` host).
  4. Click **Deploy**.

### 2. Cloudflare Workers: cheapest at scale ($0–5/month)

- Very generous limits and a global network. The $5/month paid plan covers far more traffic than this site will get for a long time.
- Next.js runs through the **OpenNext** adapter. Cloudflare also points to a newer option, **vinext**.
  - Caching needs extra setup: an R2 or KV store for the Next.js cache.
  - Some features (for example Node.js middleware) aren't supported yet.
- Worth it if traffic grows a lot, or if Vercel's Hobby terms stop fitting and $20/month feels like too much.
- Costs a day of setup and testing, so it's not the first choice.

### 3. Railway: a normal server ($5/month)

- Runs the site exactly like `npm run start` on your PC, as one always-on Node server. Nothing Next.js-specific can break.
- **$5/month Hobby plan**, which includes $5 of usage. A small Next.js server usually stays around that.
- The cache lives in the server's memory and is lost on each deploy. That's fine here: it refills within minutes.
- Good if you want to learn "real" deployment: logs, a server, environment settings. The downside is one region, so it's slower for far-away visitors.

### Also looked at

- **Netlify:** free plan gives 300 credits a month, and each production deploy uses 15. The weekly bot commit plus merges would use a good part of that. Its support for the newest Next.js caching is less proven than Vercel's.
- **Render:** a $7/month Starter server is similar to Railway, but a bit pricier and smaller.
- **A VPS** (Hetzner and others, about $4–5/month, with Coolify): cheapest for full control, but you maintain the server, updates and security yourself. Not worth it for this site.

## Bottom line

**Launch on Vercel Hobby (free).** It's the least work, everything works as built, and it's what most Next.js teams use, which reads well on a resume. Revisit if the site starts making money: Vercel Pro at $20/month, or Cloudflare at $5/month if you're willing to spend the setup time.

## Sources

- [Vercel pricing](https://vercel.com/pricing) · [Hobby plan (non-commercial use)](https://vercel.com/docs/plans/hobby)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Next.js on Workers (OpenNext)](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [OpenNext for Cloudflare](https://opennext.js.org/cloudflare)
- [Railway pricing](https://railway.com/pricing) · [Railway plans](https://docs.railway.com/pricing/plans)
- [Netlify pricing](https://www.netlify.com/pricing/) · [Netlify credit-based plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)
- [Render vs Railway (Encore, Nov 2026)](https://encore.dev/articles/render-vs-railway)
