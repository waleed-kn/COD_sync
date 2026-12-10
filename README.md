# CODSync

[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)

> Replace `OWNER/REPO` above with your GitHub username and repository name.

CODSync is a web application for small online sellers in Pakistan to manage Cash-on-Delivery (COD) orders and reconcile courier settlement statements. It helps sellers track order statuses, import orders from CSV, match courier payouts against expected COD amounts, and monitor store metrics from one calm workspace.

## Features (Currently Built)

- **Authentication & Security:** Email/password registration and login with Auth.js v5 (Credentials + JWT), bcrypt hashing, database-backed login/register throttling (`AuthAttempt`), security headers, and `GET /api/health`.
- **Orders & Customers:** Paginated order management (`/orders`) with URL-synced search (order #, customer, phone, product, tracking), status/courier filters, status updates, delete confirmation, automatic Pakistani phone normalization (`923XXXXXXXXX`), tracking normalization, and bulk CSV import (`/sample-orders.csv`, up to 2 MB / 2,000 rows).
- **Courier Settlement Reconciliation:** 3-step CSV upload and column-mapping workflow (`/reconcile`) with 5-row preview, automatic column suggestion, exact-amount matching (`MATCHED`, `AMOUNT_MISMATCH`, `UNMATCHED`, `DUPLICATE`), paginated review (`/reconcile/[settlementId]`), and idempotent `"Mark matched orders as Paid"` confirmation.
- **Dashboard:** Live Pakistan-time (`Asia/Karachi`) metrics (`/dashboard`) with `7d` / `30d` / `90d` range selector, 5 KPI cards with period-over-period trends, Recharts daily Orders vs. Returned chart, Orders by Status breakdown, and Recent Orders.
- **AI Chat-to-Order (UI Ready, Backend Pending):** Responsive `/capture` review workflow wired to `createOrderAction` so orders are never saved without seller confirmation; server-side Groq LLM extraction and daily quota tracking are not wired yet (see [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md)).
- **Public Pages:** Marketing landing page (`/`) and illustrative pricing page (`/pricing`, auth-aware).

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4 (custom warm cream / forest green / terracotta design tokens; zero blue/indigo/violet/purple), `lucide-react` icons, `Inter` + `Fraunces` fonts
- **Database & ORM:** PostgreSQL on Neon, Prisma 6 (`prisma migrate`)
- **Auth:** Auth.js v5 (`next-auth@beta`, Credentials + JWT), `bcryptjs`
- **Validation & CSV:** Zod v4, Papa Parse
- **Charts & Motion:** Recharts, Framer Motion
- **Testing & Quality:** Vitest, ESLint, custom Node architecture checker (`scripts/check-architecture.ts`)

## Architecture Summary

CODSync is built as a **modular monolith** in a single Next.js deployment. Business logic is isolated in `src/modules/<name>/` (`auth`, `customers`, `orders`, `reconciliation`, `dashboard`, `ai-capture`) with strict downward dependencies (`app` → `dashboard` / `reconciliation` / `ai-capture` → `orders` → `customers` → `auth` / `shared`), public-door `index.ts` imports, `userId`-scoped repositories, and thin App Router pages/Server Actions.

Read the full rules and module boundaries in [ARCHITECTURE.md](ARCHITECTURE.md).

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/OWNER/REPO.git
   cd CODsync
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```
4. **Configure Neon PostgreSQL & Auth secret in `.env`:**
   - Create a Neon project and set `DATABASE_URL` (pooled `-pooler` URL with `pgbouncer=true`) and `DIRECT_URL` (non-pooled direct URL).
   - Generate `AUTH_SECRET` with `npx auth secret` and paste it into `.env`.
   - Set `AUTH_URL="http://localhost:3000"`.
5. **Apply database migrations:**
   ```bash
   npx prisma migrate dev
   ```
6. **Seed the repeatable demo dataset:**
   ```bash
   npm run seed
   ```
7. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

### Demo Account

After running `npm run seed`, sign in at `/login` with:
- **Email:** `demo@codsync.test`
- **Password:** `Demo12345!`

See [docs/DEMO.md](docs/DEMO.md) for the full reconciliation and dashboard walkthrough.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local Next.js development server |
| `npm run build` | Build Next.js production bundle (`next build`) |
| `npm run vercel-build` | Run `prisma migrate deploy && next build` (used by Vercel) |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript typecheck (`tsc --noEmit`) |
| `npm test` | Run unit tests with Vitest (integration tests skip if `TEST_DATABASE_URL` is unset) |
| `npm run test:integration` | Run integration tests against `TEST_DATABASE_URL` |
| `npm run test:all` | Run unit tests followed by integration tests |
| `npm run check:arch` | Run the architecture rule linter (`scripts/check-architecture.ts`) |
| `npm run seed` | Reset and seed the `demo@codsync.test` seller with 18 orders |
| `npm run check:dashboard -- <email> [7d\|30d\|90d]` | Independent ground-truth Prisma check for dashboard KPIs |
| `npm run smoke -- <baseUrl>` | Run HTTP smoke checks against a local or deployed URL |

*(Note: an `eval:ai` script is not in `package.json` yet because the server-side AI extraction backend is pending Phase 4.)*

## Tests & CI

- **Unit tests:** 14 test files in `tests/unit/` covering schemas, phone/tracking normalizers, Pakistan-day date math, CSV import, reconciliation matching, dashboard aggregations, auth throttling, and architecture rules.
- **Integration tests:** 4 test files in `tests/integration/` covering cross-module tenant isolation, Pakistan-day SQL bucketing, and 1,000-order / 2,000-row CSV performance benchmarks. They require `TEST_DATABASE_URL` pointing to a separate Neon test branch.
- **CI:** [.github/workflows/ci.yml](.github/workflows/ci.yml) runs `prisma validate`, `lint`, `tsc --noEmit`, `check:arch`, `npm test`, and `npm run build` on every push/PR, and runs `test:integration` on pushes to `main` when the `TEST_DATABASE_URL` GitHub Actions secret is set.

See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for details.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — Modular monolith rules, schema, and patterns
- [docs/DEMO.md](docs/DEMO.md) — Step-by-step demo & reconciliation verification guide
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Production deployment on Neon + Vercel
- [docs/USER_GUIDE.md](docs/USER_GUIDE.md) — Seller guide for day-to-day usage
- [docs/TRACEABILITY.md](docs/TRACEABILITY.md) — SRS requirement traceability matrix
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md) — Test levels, inventory, and acceptance checklist
- [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) — Known limitations and future work

## Known Limitations

CODSync is a single-seller MVP built for a university project: there are no live courier APIs, no real billing or enforced plan limits, settlement CSV headers must be on row 1, amount matching is exact with no fee tolerance, and the AI Chat-to-Order server-side Groq integration is not wired yet. See the full list in [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md).

## License

University project — license TBD (add an `MIT` or chosen license file before public release).
