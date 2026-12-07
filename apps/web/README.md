# SimplyChain web app

Next.js + React + TypeScript. Market data comes from CoinGecko's **free** API, cached on the server for 5 minutes.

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
