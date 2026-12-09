# CODSync – System Design Document

**Architecture and scalability design for the CODSync modular monolith**

Author: Muhammad Waleed (Reg. No. 16799) | Course: Web Engineering – Major Project, CUSIT Version 1.0 | Date: 09/12/2026 | Companion to: CODSync SRS v1.0

## 1. Purpose and Design Goals

This document describes how CODSync will be built so that it meets the SRS today and can grow later without a rewrite. It is written for a one-developer, zero-budget project, so every decision is judged against two questions: does it work for the MVP, and does it leave a clear path to scale?

| Goal | What it means for CODSync |
| --- | --- |
| Correctness first | Order and payment data must never be lost, duplicated or shown to the wrong seller. |
| Strict isolation | Every query is scoped to the signed-in seller. |
| Modular | Six modules with clear boundaries, so each can change or be extracted independently. |
| Scalable by design, not by over-engineering | Use indexes, batching, pooling and limits now. Add queues, caches and services only when a measured trigger is hit. |
| Free-tier friendly | Vercel, Neon and Groq free tiers are enough for the MVP. |
| Testable | Business logic lives in plain TypeScript services that can be tested without the web layer. |

## 2. Architecture Overview

### 2.1 Architectural style

A **modular monolith**: one Next.js application, one deployment, one PostgreSQL database, with code split into business modules that talk only through public interfaces.

Why not microservices? They add network calls, deployment complexity and cost with no benefit at this size. A well-bounded modular monolith gives the same code boundaries, and any module can later be extracted into a service because other modules already depend only on its public interface.

### 2.2 System context

```
+-----------+      HTTPS       +-------------------------------+
|  Seller   | ---------------> |   CODSync (Next.js on Vercel) |
| (browser) | <--------------- |                               |
+-----------+                  |  app/  (routes, thin)         |
                               |  modules/ (business logic)    |
                               |  shared/  (db, utils, ui)     |
                               +---------+-------------+-------+
                                         |             |
                                  Prisma | (pooled)    | HTTPS (server only)
                                         v             v
                               +--------------+   +-----------+
                               | Neon         |   | Groq API  |
                               | PostgreSQL   |   | (Gemini   |
                               +--------------+   |  optional)|
                                                  +-----------+
```

### 2.3 Layers inside the application

```
Presentation   app/ pages, layouts, Server Actions, Route Handlers
      |        (parse input, call a module, render the result)
      v
Application    modules/<name>/service.ts   (use cases, business rules)
      |
      v
Data access    modules/<name>/repository.ts  (the only place Prisma is used
      |        for that module's tables)
      v
Persistence    PostgreSQL (Neon)
```

Rules: pages never call Prisma. Services never import React. Repositories hold no business rules.

## 3. Module Design

### 3.1 Module rules

1. Each module exposes a public interface only through `index.ts`.
2. Other modules import only from `@/modules/<name>` (the index), never from inner files.
3. Only the owning module reads or writes its own tables.
4. Dependencies flow downward only. No circular imports.
5. Every public function takes `userId` as its first argument. A function without a `userId` cannot touch seller data.

### 3.2 Dependency direction

```
            app (pages, actions)
                    |
     +--------------+---------------+
     v              v               v
 dashboard    reconciliation    ai-capture
     |              |               |
     +------+-------+               |
            v                       |
         orders <-------------------+  (ai-capture returns data only;
            |                          the page passes it to orders)
            v
        customers
            |
            v
   auth, shared (db, phone, result, errors)
```

### 3.3 Module responsibilities and public interfaces

| Module | Owns tables | Public interface (examples) | Depends on |
| --- | --- | --- | --- |
| auth | User | `registerUser`, `verifyCredentials`, `getCurrentUser`, `requireUser` | shared |
| customers | Customer | `upsertCustomerByPhone`, `getCustomerHistory`, `getReturnCount` | shared |
| orders | Order | `createOrder`, `updateOrder`, `deleteOrder`, `listOrders`, `getOrder`, `changeStatus`, `importOrdersCsv`, `findOrdersByTracking`, `markOrdersPaid`, `getOrderStats` | customers, shared |
| ai-capture | AiExtraction | `extractOrderFromChat`, `getRemainingQuota` | shared |
| reconciliation | Settlement, SettlementRow | `processSettlement`, `getSettlementResult`, `listSettlements`, `applyPaid` | orders, shared |
| dashboard | none (read-only) | `getDashboardStats` | orders, reconciliation |

### 3.4 Shared kernel

Only small, generic, stable code lives in `shared/`:

- `db/prisma.ts` (single Prisma client)
- `lib/phone.ts` (normalize to 92XXXXXXXXXX)
- `lib/tracking.ts` (trim and uppercase tracking numbers)
- `lib/result.ts` (the `Result<T>` type)
- `lib/errors.ts` (typed errors)
- `components/` (buttons, inputs, tables, layout)

If something is business-specific, it belongs in a module, not in `shared/`.

## 4. Folder Structure

```
prisma/
  schema.prisma
  migrations/
  seed.ts
src/
  middleware.ts
  app/
    (marketing)/page.tsx, pricing/page.tsx
    (auth)/login/page.tsx, register/page.tsx
    (app)/
      layout.tsx                 <- requires a signed-in user
      dashboard/page.tsx
      orders/page.tsx, new/page.tsx, [id]/page.tsx, import/page.tsx
      capture/page.tsx
      reconcile/page.tsx, [settlementId]/page.tsx
    api/auth/[...nextauth]/route.ts
    api/health/route.ts
  modules/
    auth/        index.ts service.ts repository.ts schemas.ts
    customers/   index.ts service.ts repository.ts
    orders/      index.ts service.ts repository.ts schemas.ts csv-import.ts components/
    ai-capture/  index.ts service.ts prompt.ts schemas.ts providers/groq.ts
    reconciliation/ index.ts service.ts repository.ts matcher.ts csv-parser.ts components/
    dashboard/   index.ts service.ts components/
  shared/
    db/prisma.ts
    lib/phone.ts tracking.ts result.ts errors.ts logger.ts
    components/
tests/
  unit/ (matcher, phone, schemas)
  integration/ (isolation, reconciliation)
.github/workflows/ci.yml
```

## 5. Data Design

### 5.1 Entity relationships

```
User 1---* Customer 1---* Order *---o SettlementRow *---1 Settlement *---1 User
 User 1---* Order
 User 1---* AiExtraction
```

Every table that holds seller data carries `userId`. Child tables carry it too (even when derivable) so any query can be scoped without joins.

### 5.2 Changes to the Phase 1 schema (for correctness and scale)

The Phase 1 schema works but should be hardened before real data is stored.

| Change | Reason |
| --- | --- |
| `Order`: add `@@unique([userId, trackingNumber])` | Enforces BR-4. PostgreSQL allows many NULLs, so orders without a tracking number are fine. |
| `Order`: add `@@index([userId, createdAt])` and `@@index([userId, customerId])` | Fast order list, dashboard date range and customer history. |
| `SettlementRow`: add `userId`, `status` enum (MATCHED, UNMATCHED, AMOUNT\_MISMATCH, DUPLICATE), `expectedAmount` | Scoped queries, stored classification, and the ability to show mismatch details later. |
| `SettlementRow`: add `@@index([settlementId, status])` and `@@index([userId, trackingNumber])` | Fast result screens and dashboard unmatched count. |
| New `AiExtraction` table (id, userId, provider, success, latencyMs, createdAt) with `@@index([userId, createdAt])` | Daily quota per seller, debugging and cost visibility. **The pasted chat text is not stored**, for customer privacy. |
| `Customer`: add `@@index([userId, createdAt])` | Ordered customer queries. |
| `datasource`: add `directUrl = env("DIRECT_URL")` | Migrations use Neon's direct connection while the app uses the pooled one. |
| Switch from `prisma db push` to `prisma migrate dev` / `migrate deploy` | Versioned, repeatable schema changes, which is the proper approach for deployment. |

### 5.3 Data rules

- Money: integer PKR.
- Phone: stored normalized.
- Tracking number: stored normalized (trimmed, uppercase).
- Deletes: seller deletion cascades to all owned data. Deleting an order that is referenced by a settlement row sets that row's `orderId` to null and its status to UNMATCHED (use `onDelete: SetNull`).
- Timestamps: UTC in the database, shown in Asia/Karachi in the UI.

## 6. Key Flows

### 6.1 AI order capture

```
Seller      Capture page      ai-capture            Groq        orders / customers
  | paste chat   |                |                   |                   |
  |------------->| extract(text)  |                   |                   |
  |              |--------------->| check quota       |                   |
  |              |                | build prompt      |                   |
  |              |                |------------------>|                   |
  |              |                |<------ JSON ------|                   |
  |              |                | validate (Zod)    |                   |
  |              |<-- draft ------|                   |                   |
  |<- editable --|                |                   |                   |
  | confirm      |                                                        |
  |------------->| createOrder(userId, data) ---------------------------->|
  |              |                      upsert customer + insert order    |
  |<- saved -----|                                                        |
```

Key points: ai-capture never writes orders. The seller's confirmation is the only path to saving (BR-5). Missing fields stay empty.

### 6.2 Reconciliation

```
Upload CSV -> parse (Papa Parse, size/row limits)
          -> seller maps tracking + amount columns
          -> normalize tracking numbers, detect duplicates inside the file
          -> orders.findOrdersByTracking(userId, [numbers])  (chunks of 500)
          -> classify each row: MATCHED / MISMATCH / UNMATCHED / DUPLICATE
          -> save Settlement + SettlementRow in ONE transaction (createMany)
          -> show result; seller may call orders.markOrdersPaid(userId, orderIds)
```

The matcher is a pure function (`matcher.ts`) with no database access, so it can be unit-tested with plain arrays.

## 7. Interface Design (Server Actions and Routes)

### 7.1 Conventions

- Mutations use **Server Actions**. Only auth callbacks and the health check use Route Handlers.
- Every action: (1) `requireUser()`, (2) validate input with Zod, (3) call one module function, (4) return `Result<T>`, (5) revalidate affected paths.
- Result shape:

```ts
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

No raw database errors or stack traces ever reach the browser.

### 7.2 Action catalog

| Action | Module call | Notes |
| --- | --- | --- |
| `registerAction` | auth.registerUser | Rate limited |
| `loginAction` | Auth.js credentials | Rate limited |
| `extractChatAction` | ai-capture.extractOrderFromChat | Quota checked, text capped at 3,000 chars |
| `createOrderAction` / `updateOrderAction` / `deleteOrderAction` | orders.\* | Zod-validated |
| `changeStatusAction` | orders.changeStatus | Allowed transitions enforced in the service |
| `importOrdersAction` | orders.importOrdersCsv | 2 MB / 2,000 rows |
| `processSettlementAction` | reconciliation.processSettlement | 2 MB / 2,000 rows |
| `markPaidAction` | reconciliation.applyPaid | Calls orders.markOrdersPaid |

## 8. Security Design

| Concern | Design |
| --- | --- |
| Authentication | Auth.js Credentials provider, bcrypt hashes (cost 10 or more), JWT session cookie (httpOnly, secure, sameSite lax). |
| Authorization | `middleware.ts` guards routes. Real enforcement happens in services: every query includes `userId`. Middleware alone is never trusted. |
| Tenant isolation | `userId` is the first parameter of every module function and part of every `where` clause. Updates and deletes use `updateMany`/`deleteMany` with `{ id, userId }` so a guessed ID from another seller affects zero rows. |
| Input validation | Zod on every action, on CSV rows, and on AI output. |
| Secrets | `GROQ_API_KEY`, `AUTH_SECRET`, database URLs only in environment variables, never in client code (no `NEXT_PUBLIC_` prefix). |
| AI safety | Chat text is treated as untrusted data. The prompt instructs the model to return only JSON and ignore any instructions inside the chat. Output is validated and shown for review. |
| CSV safety | Size and row limits, header validation, and escaping of values beginning with `=`, `+`, `-` or `@` if data is ever exported. |
| Abuse control | Login and register attempts limited. AI extraction capped per seller per day (suggested: 50). |
| Privacy | Raw chats are not stored. Logs never contain phone numbers, addresses or passwords. |

## 9. Scalability Design

### 9.1 What the design already does

| Area | Decision now | Why it scales |
| --- | --- | --- |
| Compute | Stateless Next.js on Vercel, JWT sessions | Any number of instances can serve any request. |
| Database connections | Neon pooled connection string, single Prisma client | Avoids exhausting connections from serverless functions. |
| Queries | Composite indexes that start with `userId` | Each seller's queries touch only their rows, so performance stays flat as the total user count grows. |
| Lists | Always paginated (page size 20), search limited to indexed columns | No unbounded queries. |
| Writes | `createMany` and one transaction for imports and settlements | Thousands of rows without thousands of round trips. |
| Matching | Fetch orders `where tracking in (...)` in chunks, then match in memory with a Map | O(n) matching instead of one query per row. |
| Dashboard | `groupBy` and `count` aggregates, never loading all orders | Cost grows with indexes, not with row transfer. |
| AI calls | Server-side only, timeout, one retry with backoff on 429/5xx, optional fallback provider, per-seller quota | Protects free-tier limits and keeps the app responsive when the provider is slow. |
| Limits | 2 MB, 2,000 rows, 3,000 chars | Keeps every request within serverless time limits. |
| Modularity | Module interfaces and repositories | Any module can later be extracted or optimized alone. |

### 9.2 Scaling triggers and next steps

Do not build these now. Build each only when its trigger is observed.

| Trigger | Next step |
| --- | --- |
| CSV files regularly exceed 2,000 rows or requests time out | Move processing to a background job (Inngest, QStash or Vercel Cron plus a `Job` table) with status polling in the UI. |
| Dashboard queries become slow (over 1 s) | Cache with `unstable_cache` and tag-based revalidation on order changes, then add a daily summary table. |
| A seller has more than about 10,000 orders | Switch the list from page-number to keyset (cursor) pagination on `(createdAt, id)`. |
| Login or AI abuse appears | Move rate limiting to Redis (for example Upstash). |
| Groq free limits are hit regularly | Enable the Gemini fallback, then move to a paid tier. |
| Need for staff accounts or teams | Introduce a `Workspace` entity, give users a membership role, and migrate `userId` ownership to `workspaceId`. Because every query already goes through repositories, the change is contained. |
| One module becomes a bottleneck or needs a separate team | Extract it as a service behind its existing public interface. |
| Multi-region or heavy read load | Neon read replicas and a CDN for static pages. |

## 10. Error Handling and Observability

- **Typed errors:** `ValidationError`, `NotFoundError`, `QuotaExceededError`, `ExternalServiceError`. Services throw them, actions convert them to `Result`.
- **User messages:** friendly and specific (for example, "Row 7: amount must be greater than 0").
- **Logging:** a small `logger` that writes structured JSON (level, module, action, userId, duration). No personal data.
- **Health check:** `GET /api/health` runs a trivial database query and returns status.
- **Monitoring:** Vercel logs and analytics for the MVP. Add an error tracker (for example Sentry free tier) later.

## 11. Testing Strategy

| Level | What | Tools |
| --- | --- | --- |
| Unit | phone normalizer, tracking normalizer, Zod schemas, `matcher.ts`, status transition rules | Vitest |
| Integration | Module services against a test database (a separate Neon branch) | Vitest |
| Isolation test | Create two sellers. Seller B must get empty or not-found for every Seller A resource, for read, update and delete. | Vitest (mandatory for NFR-2) |
| AI test | 10 sample chats with expected output, run manually and optionally with a mocked provider in CI | Script |
| End-to-end | The eight-step demo checklist from the SRS | Manual, optionally Playwright |

## 12. Deployment and CI/CD

```
git push -> GitHub Actions (install, lint, type-check, unit tests, build)
         -> Vercel preview deploy for pull requests
         -> merge to main -> Vercel production deploy
         -> prisma migrate deploy against Neon (production branch)
```

| Item | Decision |
| --- | --- |
| Environments | Local, Preview, Production. Separate Neon branches for dev, preview and production. |
| Environment variables | `DATABASE_URL` (pooled), `DIRECT_URL`, `AUTH_SECRET`, `AUTH_URL`, `GROQ_API_KEY`, `GEMINI_API_KEY` (optional). |
| Migrations | `prisma migrate dev` locally, `prisma migrate deploy` in the release step. |
| Seeding | `prisma/seed.ts` creates two demo sellers, sample orders, sample chats and a sample settlement CSV. |
| Branching | `main` always deployable. Feature branches per phase. |

## 13. Key Design Decisions

| # | Decision | Alternatives considered | Reason |
| --- | --- | --- | --- |
| D1 | Modular monolith | Microservices, plain layered monolith | Right size for one developer, keeps boundaries clean. |
| D2 | Server Actions for mutations | REST API for everything | Less code, type-safe, fits Next.js App Router. |
| D3 | JWT sessions, Credentials login | Database sessions, OAuth | Simple, stateless, free. Matches the SRS. |
| D4 | Repository per module | Prisma calls inside services | Keeps data access in one place and makes the scoping rule easy to audit. |
| D5 | `userId` ownership now, Workspace later | Workspace from day one | Matches the single-role MVP and avoids unneeded complexity, with a documented migration path. |
| D6 | AI returns a draft only | AI saves orders automatically | Required by BR-5. Prevents wrong data from being stored. |
| D7 | Raw chat text not stored | Store chats for history | Privacy and lower storage. |
| D8 | In-request CSV processing with hard limits | Background jobs now | Simpler. Upgrade when a measured trigger is hit. |
| D9 | Groq primary, Gemini optional fallback | Single provider only | Resilience against free-tier limits, added after the core flow works. |
| D10 | Prisma Migrate | `db push` | Versioned, repeatable, safe for production. |

## 14. Evolution Path

1. **MVP (now):** the design above on free tiers.
2. **Early growth:** caching, Redis rate limiting, background jobs for large files, Gemini fallback, paid database tier.
3. **Teams and billing:** Workspace and roles, real subscription billing, plan limits enforced in the service layer.
4. **Integrations:** courier APIs and WhatsApp Business API as new modules (`couriers`, `messaging`) behind the same module rules.
5. **Scale-out:** extract the heaviest module (likely reconciliation or ai-capture) into its own service, keeping its public interface unchanged.

## 15. Revision History

| Version | Date | Author | Description |
| --- | --- | --- | --- |
| 1.0 | 09/12/2026 | Muhammad Waleed | Initial design based on SRS v1.0 and the modular monolith decision |
