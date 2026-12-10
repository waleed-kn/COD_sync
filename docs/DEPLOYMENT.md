# CODSync Deployment Guide (Neon + Vercel)

This guide explains how to deploy CODSync to production on **Vercel** with a **Neon PostgreSQL** database.

## 1. Prerequisites

- A GitHub repository containing CODSync (`main` branch pushed).
- A [Neon](https://neon.tech) account (free tier works for a university demo).
- A [Vercel](https://vercel.com) account connected to GitHub.
- Optional (for AI Chat-to-Order): a [Groq](https://console.groq.com) API key.
- Node.js 22+ installed locally (for running smoke checks or seeding).

## 2. Environment Variables

| Variable | Meaning | Where to get it | Secret? | Must differ from local? |
|---|---|---|---|---|
| `DATABASE_URL` | Neon **pooled** Postgres connection string used by the Next.js app at runtime (`-pooler` hostname + `pgbouncer=true`) | Neon Console → Project → Connection Details → **Pooled connection** | Yes | Yes (separate prod DB) |
| `DIRECT_URL` | Neon **direct** (non-pooled) Postgres connection string used by `prisma migrate deploy` | Neon Console → Project → Connection Details → **Direct connection** | Yes | Yes (separate prod DB) |
| `AUTH_SECRET` | Random 32+ byte secret used by Auth.js v5 to sign/encrypt JWT session cookies | Run `npx auth secret` locally and copy the generated value | Yes | **Yes (MUST differ from local)** |
| `AUTH_URL` | Public base URL of the deployed app (e.g. `https://codsync.vercel.app`) | Your Vercel production domain (Auth.js v5 also auto-detects `VERCEL_URL`, but setting `AUTH_URL` explicitly is recommended) | No | Yes (your live HTTPS URL) |
| `GROQ_API_KEY` | API key for server-side Groq LLM extraction | Groq Console → API Keys | Yes | Optional |
| `GROQ_MODEL` | Groq model identifier (e.g. `llama-3.3-70b-versatile`) | Groq Console → Models | No | No |
| `GEMINI_API_KEY` | Optional fallback LLM API key | Google AI Studio | Yes | Optional |

> Never prefix any secret with `NEXT_PUBLIC_`. All secrets remain strictly server-side.

## 3. Set Up Neon (Production Database)

1. Sign in to Neon and click **New Project**.
2. Choose a region close to your users and Vercel region (for Pakistan, **Singapore `ap-southeast-1`** or **Frankfurt `eu-central-1`** gives low latency).
3. Copy two connection strings from **Connection Details**:
   - **Pooled connection** (contains `-pooler` in the hostname) → append `&pgbouncer=true&connect_timeout=30&pool_timeout=30` if not present. This is your `DATABASE_URL`.
   - **Direct connection** (no `-pooler` in the hostname) → append `?sslmode=require&connect_timeout=30` (or `&connect_timeout=30`). This is your `DIRECT_URL`.
4. *(Recommended for CI)* Create a separate Neon branch named `test` and copy its direct URL into GitHub **Settings → Secrets and variables → Actions → `TEST_DATABASE_URL`**.

## 4. Deploy on Vercel

1. Sign in to Vercel → **Add New… → Project** → import your GitHub repository.
2. In **Build & Development Settings**:
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run vercel-build` (runs `prisma migrate deploy && next build`).
   - **Install Command:** `npm ci` (runs `postinstall` → `prisma generate`).
3. In **Environment Variables**, add `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL`, and (if used) `GROQ_API_KEY` / `GROQ_MODEL` for **Production**.
4. In **Project Settings → Functions → Function Region**, pick the region closest to your Neon database region (e.g., `sin1` Singapore or `fra1` Frankfurt) to minimize query latency.
5. Click **Deploy**.

## 5. How Migrations Run

- `npm run vercel-build` runs `prisma migrate deploy && next build`.
- `prisma migrate deploy` reads `DIRECT_URL` (defined as `directUrl` in `prisma/schema.prisma`) because PostgreSQL schema locks and advisory locks require a direct, non-pooled connection.
- Every pending migration in `prisma/migrations/` is applied automatically before `next build` finishes.
- Local builds (`npm run build`) and CI `verify` run plain `next build` without touching any database.

## 6. How to Roll Back

### Application code rollback
1. Open your project in Vercel → **Deployments**.
2. Find the last known-good deployment, click **⋯ → Promote to Production** (or **Instant Rollback**).

### Database schema rollback (forward-only migrations)
Prisma migrations are **forward-only** — never edit or delete an already-applied migration folder in `prisma/migrations/`. If a migration causes an issue in production:
1. Roll back the Vercel deployment first if the new code is broken.
2. Locally, revert or adjust `prisma/schema.prisma` to the safe schema state.
3. Generate a new **corrective migration**:
   ```bash
   npx prisma migrate dev --name revert_<short_reason>
   ```
4. Test locally, push to `main`, and let `vercel-build` apply the corrective migration forward.

## 7. Run the Smoke Test

After deployment finishes, run the smoke checker from your machine against your live URL:

```bash
npm run smoke -- https://your-app.vercel.app
```

It verifies `/api/health`, `/`, `/pricing`, `/login`, `/register`, logged-out redirects on `/dashboard`, `/orders`, `/capture`, `/reconcile`, `/api/auth/providers`, security headers, and both sample CSV downloads. All 12 checks must report `PASS`.

## 8. Seed the Demo User on a Live Demo Database

If you want the demo seller (`demo@codsync.test` / `Demo12345!`) and 18 sample orders on a live university-demo database, run the seed from your local machine by passing the live connection strings:

**macOS / Linux / Git Bash:**
```bash
DATABASE_URL="postgresql://..." DIRECT_URL="postgresql://..." npm run seed
```

**Windows PowerShell:**
```powershell
$env:DATABASE_URL="postgresql://..."; $env:DIRECT_URL="postgresql://..."; npm run seed
```

> **Safety guard note:** `prisma/seed.ts` refuses to run if `NODE_ENV=production` or if `DATABASE_URL` contains the substring `prod`. Keep `NODE_ENV` unset locally and do not name your demo Neon database/branch with `prod` if you intend to seed it. Never seed a database holding real customer data.

## 9. Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| Vercel build fails on Prisma (`@prisma/client did not initialize`) | `prisma generate` did not run during install | Confirm `"postinstall": "prisma generate"` is in `package.json` and Vercel uses `npm ci` / `npm install`. |
| `500` error on `/login` or `/api/auth/providers` | `AUTH_SECRET` is missing or too short in Vercel env vars | Generate a secret with `npx auth secret`, add `AUTH_SECRET` in Vercel → Environment Variables, and redeploy. |
| AI extraction fails or returns service error | `GROQ_API_KEY` is missing/invalid or `GROQ_MODEL` name is deprecated/wrong | Verify `GROQ_API_KEY` and `GROQ_MODEL` in Vercel Environment Variables against Groq Console, then redeploy. |
| Neon connection error or hang during `prisma migrate deploy` | Pooled URL (`-pooler`) was pasted into `DIRECT_URL` | Put the **non-pooled** direct Neon URL into `DIRECT_URL` and keep the `-pooler` URL in `DATABASE_URL`. |
| `/api/health` returns `503` | Database unreachable or wrong `DATABASE_URL` | Check Neon project status and verify `DATABASE_URL` has `?sslmode=require`. |
