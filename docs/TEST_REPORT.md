# CODSync — Test Report & Verification Guide

## 1. How to Run Each Test Level

| Level | Command | Notes |
|---|---|---|
| **Unit tests** | `npm test` | Runs all 14 unit test files in `tests/unit/`. Integration tests auto-skip when `TEST_DATABASE_URL` is unset. |
| **Integration tests** | `TEST_DATABASE_URL="<neon-test-url>" npm run test:integration` | Runs all 4 files in `tests/integration/` against an isolated Neon test branch. Never point at dev or production. |
| **All tests** | `TEST_DATABASE_URL="<neon-test-url>" npm run test:all` | Runs unit tests followed by integration tests. |
| **Architecture check** | `npm run check:arch` | Runs `scripts/check-architecture.ts` to verify rules R1–R7 (zero violations required). |
| **AI evaluation** | *(Not yet added — pending Phase 4 AI backend)* | Will run sample Roman Urdu / English chat fixtures against the Groq extractor once implemented. |
| **HTTP smoke check** | `npm run smoke -- http://localhost:3000` (or live Vercel URL) | Verifies `/api/health`, public routes, logged-out redirects, security headers, auth providers, and sample CSVs. |
| **Manual acceptance** | Follow the 8-step checklist in Section 4 below + [DEMO.md](DEMO.md) | Verified in browser at 360px, 768px, and 1280px. |

## 2. Test File Inventory

| File | Level | What It Covers |
|---|---|---|
| `tests/unit/auth-schemas.test.ts` | Unit | `registerSchema` and `loginSchema` trimming, lowercasing, and 8–72 char password limits |
| `tests/unit/auth-service.test.ts` | Unit | `registerUser` bcrypt hashing, duplicate email / `P2002` `ConflictError`, timing-safe `verifyCredentials` |
| `tests/unit/auth-throttle.test.ts` | Unit | `LOGIN` (8/15m) & `REGISTER` (10/1h) throttling, `clearFailures`, 24h cleanup, `getClientIp` |
| `tests/unit/phone.test.ts` | Unit | Pakistani phone normalization (`0300-...`, `+92...`, `0092...`, `300...` → `923001234567`) and invalid inputs |
| `tests/unit/tracking.test.ts` | Unit | Tracking number trimming, whitespace stripping, and uppercasing |
| `tests/unit/pk-date.test.ts` | Unit | `startOfPakistanDay`, `addDays`, `pkDateKey`, and `listPkDayKeys` across UTC midnight & year rollover |
| `tests/unit/orders-schemas.test.ts` | Unit | `createOrderSchema` normalization/validation and `listOrdersQuerySchema` defaults & status parsing |
| `tests/unit/orders-csv.test.ts` | Unit | `parseOrdersCsv` aliases, missing headers, bad amounts/phones, duplicate tracking, BOM, >2,000 rows, `SAMPLE_CSV` |
| `tests/unit/orders-stats.test.ts` | Unit | `getOrderStats` zero-filled statuses and `getOrdersPerDay` zero-filled N-day series |
| `tests/unit/reconciliation-sample.test.ts` | Unit | End-to-end pure verification of `public/sample-settlement.csv` (`COD Amount` vs `Net Payable`) |
| `tests/unit/dashboard-range.test.ts` | Unit | `parseRange` fallback to `"30d"` and `resolveRange` Pakistan-day current/previous windows |
| `tests/unit/dashboard-trend.test.ts` | Unit | `changePct` rounding and `null` handling when previous value is `0` |
| `tests/unit/dashboard-service.test.ts` | Unit | `getDashboardStats` KPI aggregation, `DELIVERED+PAID` sum, JSON serializability, and `greetingFor` PKT hours |
| `tests/unit/check-architecture.test.ts` | Unit | Passing and failing samples for every architecture rule `R1`–`R7` |
| `tests/integration/orders-isolation.test.ts` | Integration | Seller B cannot read, update, delete, change status, find by tracking, or mark Seller A's orders paid |
| `tests/integration/orders-stats.test.ts` | Integration | Real Postgres double `AT TIME ZONE` Pakistan-day SQL bucketing, `[from, to)` bounds, and `getUnmatchedCount` isolation |
| `tests/integration/full-isolation.test.ts` | Integration | Full cross-module tenant isolation matrix (`customers`, `orders`, `reconciliation`, `dashboard`, `AiExtraction`) + byte-for-byte Seller A snapshot |
| `tests/integration/performance.test.ts` | Integration | Latency benchmarks on 1,000 orders / 200 customers / 2,000-row settlement CSV (`<2s` list/dashboard, `<8s` reconciliation) |

## 3. Latest Run Results (Fill After Running)

| Suite | Date | Command | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Architecture check | `YYYY-MM-DD` | `npm run check:arch` | | | | |
| Unit tests | `YYYY-MM-DD` | `npm test` | | | | |
| Integration tests | `YYYY-MM-DD` | `npm run test:integration` | | | | |
| Lint + Typecheck + Build | `YYYY-MM-DD` | `npm run lint && npx tsc --noEmit && npm run build` | | | | |
| Smoke check | `YYYY-MM-DD` | `npm run smoke -- <url>` | | | | |

## 4. Manual Acceptance Checklist (SRS 8-Step Demo)

| # | Step | Expected Outcome | Result (PASS / FAIL) | Notes |
|---|---|---|---|---|
| 1 | Open `/` logged out, then `/pricing` | Warm minimal landing page and 3 pricing plans render cleanly at 360px and 1280px with no horizontal scroll | | |
| 2 | Register a new account at `/register`, log out, then sign in as `demo@codsync.test` | Account registers and lands on `/dashboard`; logout returns to `/login`; wrong password shows generic error; demo login succeeds | | |
| 3 | Inspect `/dashboard` across `7 days`, `30 days`, and `90 days` | KPI cards match `npm run check:dashboard -- demo@codsync.test 30d`; chart and status bars update cleanly | | |
| 4 | Open `/orders`, search by phone/order #, filter by status, change one status, delete a test order | URL query string updates and survives refresh; status updates immediately; delete requires modal confirmation | | |
| 5 | Import `public/sample-orders.csv` via **Import** modal on `/orders`, then re-upload it | First upload imports 3 orders; second upload reports duplicate tracking numbers without crashing | | |
| 6 | Open `/capture`, paste a chat, edit extracted fields, and click **Save Order** | Order is only created after clicking Save; missing fields show `"Not found, please fill in"` | | |
| 7 | Open `/reconcile`, upload `public/sample-settlement.csv`, map `CN Number` + `COD Amount`, and run reconciliation | Result shows 19 saved rows (+1 skipped): 11 Matched, 3 Mismatch, 3 Unmatched, 2 Duplicate | | |
| 8 | Click **Mark matched orders as Paid**, confirm, then click it a second time | First click updates 9 orders (1 already Paid, 1 Returned skipped); second click updates 0 | | |

## 5. How Tenant Isolation Is Tested (Plain Words)

CODSync stores all sellers in one PostgreSQL database, so every piece of seller data is tagged with `userId`. Our integration tests (`orders-isolation.test.ts` and `full-isolation.test.ts`) create two completely separate sellers — **Seller A** and **Seller B** — in a dedicated test database. Seller A creates customers, orders with tracking numbers, a courier settlement, and AI usage rows. Then Seller B tries every read, search, update, status change, delete, and mark-paid operation using Seller A's real IDs and tracking numbers. The tests verify that Seller B always receives "Not Found", an empty list, or zero — and then re-reads every row belonging to Seller A to prove nothing changed by even a single byte.
