# SimplyChain web app

Next.js + React + TypeScript. Market data comes from CoinGecko's **free** API, saved for 5 minutes.

## Run it in VS Code

**One-time setup**

1. Install [Node.js LTS](https://nodejs.org) (v20 or newer). Check in a terminal with `node --version`.
2. Open the repo folder in VS Code: **File → Open Folder… → `SimplyChain`** (or `cryptoWebapp`).
3. Open a terminal: **Terminal → New Terminal** (`` Ctrl+` ``).
4. Install packages (only needed the first time, or after `package.json` changes):

   ```powershell
   cd apps/web
   npm install
   ```

**Every time**

```powershell
cd apps/web
npm run dev
```

Then open http://localhost:3000. Pages reload automatically when you save a file. Stop the server with `Ctrl+C`.

**Other commands** (run inside `apps/web`)

| Command | What it does |
|---|---|
| `npm run build` | Production build; also type-checks. Run before opening a PR. |
| `npm start` | Serves the production build (run `npm run build` first). |
| `npm run lint` | Checks code style. |

If PowerShell says `npm` isn't recognized, restart VS Code after installing Node. If it says running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

## Optional keys

Everything works without keys. Put any you have in a file `apps/web/.env.local` (git-ignored, never commit it):

```
COINGECKO_DEMO_API_KEY=your-key-here
GITHUB_TOKEN=your-token-here
ANTHROPIC_API_KEY=your-key-here
```

| Key | Free? | What it does |
|---|---|---|
| `COINGECKO_DEMO_API_KEY` | Free, from coingecko.com/en/api | **Strongly recommended.** The site covers 70 coins, and each coin's first visit needs a few CoinGecko calls. The keyless API allows only a handful a minute (shared with everyone on your network), so pages load slowly or show "temporarily unavailable". The Demo key allows 30 a minute. |
| `GITHUB_TOKEN` | Free, a GitHub token with no scopes | 5,000 GitHub requests an hour instead of 60. |
| `ANTHROPIC_API_KEY` | Paid, from the Claude Console (console.anthropic.com) | Lets Claude pick and write the homepage's "This week" highlights. About $0.10 a run, once a week, plus once per production build. Without it, a keyword rule picks from blog posts only. |

## Daily data job

A project page needs data from CoinGecko, DeFiLlama, GitHub and Blockchair. Asking them during a visit took 7 to 20
seconds on Vercel, where the server's memory cache is usually empty. So a job collects it ahead of time and saves it in
PostgreSQL (table `saved_data`), and the page only reads it.

| Data | Refreshed |
|---|---|
| Prices | By the site, when the saved copy is over 5 minutes old |
| Supply history, fees, on-chain activity, GitHub activity | Every day, by the job |
| Descriptions and links | Once a week, by the job |

- **Automatic:** GitHub Actions runs it every day at 04:00 UTC (`.github/workflows/daily-data.yml`). It needs the
  `DATABASE_URL` repository secret and uses `COINGECKO_DEMO_API_KEY`. No AI, nothing paid.
- **When a source fails:** its last good value is kept for up to 14 days, and the page shows the date of its oldest data.
  If more than 20% of the coins fail, the run fails and GitHub sends an email.
- **Without a database:** pages ask the services directly, as before: slower, but everything still works.
- **By hand:** `npm run daily-data` from `apps/web`. It writes to the database in `.env.local`.

## Weekly data job

The homepage highlights and the Upcoming events page cover all 70 coins. Collecting that takes a few minutes,
too long for a page request, so a job does it ahead of time and saves `data/weekly.json`, which the site reads.

- **Automatic:** GitHub Actions runs it every Monday at 06:00 UTC (`.github/workflows/weekly-data.yml`) and
  commits the new file to `main`. Run it any time from the repository's **Actions** tab → *Weekly data* → *Run workflow*.
- **Keys on GitHub:** add them as repository secrets (Settings → Secrets and variables → Actions):
  `COINGECKO_DEMO_API_KEY` (strongly recommended) and optionally `ANTHROPIC_API_KEY`. The GitHub token is provided automatically.
- **By hand:** `npm run weekly-data` from `apps/web` (uses the keys in `.env.local`).

## PostgreSQL (optional)

When `DATABASE_URL` is set, the weekly job also saves each run to PostgreSQL, and the site reads the newest run
from there. Without it, everything works from `data/weekly.json` as before; if the database is unreachable, the
site falls back to the file too.

**Tables** (`db/migrations/001_weekly_data.sql`)

| Table | What it holds |
|---|---|
| `weekly_runs` | One row per run: when, how long it took, how many coins, and the highlights, latest updates and events as JSONB. Old weeks are kept for history. |
| `coins` | Every coin the job has covered, upserted each run (name, ticker, category, links), with first and last seen dates. |
| `saved_data` | The latest prices and the data behind each project page, one JSONB row per item (`003_saved_data.sql`). |
| `weekly_run_coins` | Which coins each run covered and their market-cap position that week, to compare coverage and ranks week to week. |

Each run is saved in one transaction, so a failure never leaves half a week in the database.

**Set it up**

1. Create a database. A free one from [Neon](https://neon.tech) or [Supabase](https://supabase.com) works, or a local
   PostgreSQL 14+. Copy its connection string.
2. Add it to `apps/web/.env.local`:
   ```
   DATABASE_URL=postgresql://user:password@host/dbname
   ```
3. Create the tables: `npm run db:migrate` from `apps/web`. Safe to run again: each migration runs once.
4. For the weekly job on GitHub, add the same string as a repository secret named `DATABASE_URL`. The workflow
   then runs the migrations and saves each run.
5. Where the site is hosted, set `DATABASE_URL` in its environment variables too.

New schema changes go in a new numbered file in `db/migrations` (`002_...sql`); never edit one that has been applied.
- If the file is missing or more than 10 days old, the site falls back to collecting live for the hand-reviewed projects.

## Where things are

| Path | What |
|---|---|
| `src/app/page.tsx` | Homepage (based on prototype `design/prototypes/01-minimal-search`) |
| `src/app/projects/[slug]/page.tsx` | Project page (market data now, research profile later) |
| `src/app/compare/[pair]/page.tsx` | Comparison page, e.g. `/compare/icp-vs-hbar` |
| `src/app/api/search/route.ts` | Search endpoint used by the search box |
| `src/lib/market/` | Market-data provider (CoinGecko). Swap providers here without touching the UI. |
| `src/lib/projects.ts` | The hand-picked project list, chips, featured and comparisons |
| `src/app/globals.css` | All styles and color tokens |
