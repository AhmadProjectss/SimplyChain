# 06 — Design & Development Roadmap

We design in **Figma before coding**.

## Sequence

| # | Phase | Output | Status |
|---|---|---|---|
| 0 | Planning documents | These `docs/` files | 🟡 In progress |
| 1 | Define complete website structure | Final [sitemap](02-site-structure.md), page sections | ⬜ |
| 2 | Design the homepage | Chosen direction: [prototype 01 minimal search](../design/prototypes/01-minimal-search.png) | ✅ |
| 3 | Design the individual project profile | Figma frames, **using ICP as the example** | ⬜ |
| 4 | Design the crypto directory | Figma frames | ⬜ |
| 5 | Design the comparison page | Figma frames (e.g. ICP vs HBAR) | ⬜ |
| 6 | Establish reusable design components | Component library / design system | ⬜ |
| 7 | Implement the frontend | Next.js app in [`apps/web`](../apps/web/README.md): homepage with live free market data done | 🟡 Started |
| 8 | Build the backend and data integrations | NestJS API, database, research pipeline | ⬜ |
| 9 | Deploy the application | Live site | ⬜ |

## Notes

- The project profile is the most important page. Phase 3 may deserve the most design time.
- Reusable components (phase 6) will naturally emerge during phases 2–5. Collecting them as we go makes phase 6 faster.

## Open questions

- [ ] Do we want an MVP cut, a smaller first release (e.g. profiles + directory only, comparison later)?
- [ ] Target dates for each phase?
