# 05 — Technical Architecture

## Preferred stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + TypeScript | Website interface, charts, search, project profiles |
| Backend | Node.js + TypeScript + NestJS | Business logic, APIs, AI integrations, data processing |
| Database | PostgreSQL + Prisma | Projects, metrics, historical information, research data |
| Integrations | CoinGecko, DeFiLlama, GitHub, LLM APIs | External data and AI |
| Hosting | Conventional cloud hosting | No dependency on ICP |

```
┌──────────────────┐      ┌──────────────────────────┐      ┌──────────────┐
│ React + TS       │ ───► │ NestJS API (TypeScript)  │ ───► │ PostgreSQL   │
│ (frontend)       │      │  - controllers           │      │ via Prisma   │
└──────────────────┘      │  - services              │      └──────────────┘
                          │  - research pipeline     │
                          └────────────┬─────────────┘
                                       │
                 ┌──────────┬──────────┼──────────┬───────────┐
                 ▼          ▼          ▼          ▼           ▼
             CoinGecko  DeFiLlama   GitHub    LLM APIs   (Token Terminal, Dune)
```

## Decisions

### ICP is not required for the backend
We moved away from building on ICP in favor of a conventional, flexible architecture. ICP stays a *subject* of research (and the first profile design example), not a platform dependency.

### TypeScript over Java Spring Boot
Spring Boot was considered. TypeScript was chosen because it is **one language across frontend and backend**. NestJS was chosen because its structure maps onto Spring Boot concepts the team already knows:

| Spring Boot | NestJS |
|---|---|
| `@RestController` | `@Controller()` |
| `@Service` | `@Injectable()` provider |
| `@Configuration` / modules | `@Module()` |
| Dependency injection | Dependency injection (constructor-based) |
| JPA / Hibernate | Prisma |

## Open questions

- [x] Which frontend framework: plain React (Vite), or Next.js for server-side rendering? SEO matters for the organic-traffic model in [07-business-model.md](07-business-model.md), which favors Next.js. → *Decided (2026-12-01): **Next.js** (React + TypeScript). Server rendering helps SEO, and its server-side caching keeps free market-data APIs within their rate limits.*
- [x] Database access: Prisma or plain SQL? → *Started (2026-12-15): the weekly data job saves to **PostgreSQL** through `pg` with plain SQL migrations (`apps/web/db/migrations`). Prisma can come with the NestJS API.*
- [ ] Which chart library?
- [ ] Where does the research pipeline run: inside the NestJS app as scheduled jobs, or as a separate worker?
- [ ] Which cloud provider?
- [x] Monorepo layout (e.g. `apps/web`, `apps/api`, shared types)? → *Started (2026-12-01): the web app lives in `apps/web`; the NestJS API will go in `apps/api`.*
