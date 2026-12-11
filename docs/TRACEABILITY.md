# CODSync — SRS Requirement Traceability Matrix

This table maps every SRS requirement ID to its real implementation status in the repository.

## Traceability Table

| ID | Status | Where Implemented | Evidence |
|---|---|---|---|
| **AUTH-1** | DONE | `src/modules/auth/service.ts`, `src/app/(auth)/actions.ts`, `src/app/(auth)/register/page.tsx` | `tests/unit/auth-schemas.test.ts`, `tests/unit/auth-service.test.ts` |
| **AUTH-2** | DONE | `src/modules/auth/auth.ts`, `src/app/(auth)/actions.ts`, `src/app/(auth)/login/page.tsx` | `tests/unit/auth-service.test.ts`, `scripts/smoke.ts` |
| **AUTH-3** | DONE | `src/app/(auth)/actions.ts` (`logoutAction`), `src/shared/components/layout/TopBar.tsx` | manual check: click user menu → Log out → redirects to `/login` |
| **AUTH-4** | DONE | `src/proxy.ts`, `src/modules/auth/edge.ts`, `src/modules/auth/current-user.ts` (`requireUser`) | `scripts/smoke.ts` (307 redirects to `/login` on all protected routes) |
| **AUTH-5** | DONE | `src/modules/auth/service.ts` (bcrypt cost 10, timing-safe dummy hash), `src/modules/auth/throttle.ts` | `tests/unit/auth-service.test.ts`, `tests/unit/auth-throttle.test.ts` |
| **CUS-1** | DONE | `src/shared/lib/phone.ts` (`normalizePhone`) | `tests/unit/phone.test.ts` |
| **CUS-2** | DONE | `src/modules/customers/repository.ts`, `src/modules/customers/service.ts` (`@@unique([userId, phone])`) | `tests/integration/orders-isolation.test.ts`, `tests/integration/full-isolation.test.ts` |
| **CUS-3** | DONE | `src/modules/orders/repository.ts` (`listByCustomer`), `src/modules/orders/service.ts` (`getOrderDetail`), `src/app/(app)/orders/[id]/page.tsx`, `OrderDetailView.tsx` | `tests/integration/orders-isolation.test.ts`, manual check: open any order at `/orders/[id]` to view Customer History |
| **CUS-4** | DONE | `src/modules/orders/repository.ts` (`countReturnedByCustomer`), `src/modules/orders/service.ts` (`repeatReturnWarning`), `src/modules/orders/components/OrderDetailView.tsx` | manual check: customer with ≥2 `RETURNED` orders displays repeat-return warning banner on `/orders/[id]` |
| **ORD-1** | DONE | `src/modules/orders/service.ts` (`createOrder`), `src/app/(app)/orders/actions.ts`, `src/app/(app)/orders/new/page.tsx`, `OrderForm.tsx` | `tests/unit/orders-schemas.test.ts`, manual check: create order at `/orders/new` |
| **ORD-2** | DONE | `src/modules/orders/repository.ts` (`listOrders`), `src/app/(app)/orders/page.tsx`, `src/modules/orders/components/OrdersView.tsx` | `tests/unit/orders-schemas.test.ts`, `tests/integration/performance.test.ts`, manual check: search/filter/paginate `/orders` |
| **ORD-3** | DONE | `src/modules/orders/service.ts` (`getOrderDetail`, `updateOrder`), `src/app/(app)/orders/[id]/page.tsx`, `src/app/(app)/orders/[id]/edit/page.tsx`, `OrderDetailView.tsx`, `OrderForm.tsx` | `tests/integration/orders-isolation.test.ts`, manual check: view `/orders/[id]` and edit at `/orders/[id]/edit` |
| **ORD-4** | DONE | `src/modules/orders/service.ts` (`changeStatus`), `src/app/(app)/orders/actions.ts`, `src/modules/orders/components/OrderRowActions.tsx` | `tests/integration/orders-isolation.test.ts`, manual check: change status from row menu on `/orders` |
| **ORD-5** | DONE | `src/modules/orders/service.ts` (`deleteOrder`), `src/app/(app)/orders/actions.ts`, `src/modules/orders/components/DeleteOrderModal.tsx` | `tests/integration/orders-isolation.test.ts`, manual check: delete order via confirmation modal on `/orders` |
| **ORD-6** | DONE | `src/modules/orders/csv-import.ts`, `src/modules/orders/service.ts` (`importOrdersCsv`), `src/modules/orders/components/ImportOrdersModal.tsx` | `tests/unit/orders-csv.test.ts`, `public/sample-orders.csv`, manual check: upload sample CSV on `/orders` |
| **AI-1** | DONE | `src/modules/ai-capture/components/ChatInputPanel.tsx`, `CaptureView.tsx` | manual check: paste text on `/capture` and verify 3,000-character counter and limit |
| **AI-2** | NOT DONE | `src/modules/ai-capture/components/CaptureView.tsx` (placeholder client extractor) | Server-side Groq LLM provider (`providers/groq.ts`), system prompt, and Server Action are not implemented yet. |
| **AI-3** | DONE | `src/modules/ai-capture/components/ExtractedOrderForm.tsx`, `CaptureView.tsx` | manual check: extracted draft is editable and only saved when clicking Save Order (`createOrderAction`) |
| **AI-4** | DONE | `src/modules/ai-capture/components/ExtractedOrderForm.tsx` | manual check: missing fields stay empty with `"Not found, please fill in"` terracotta hint |
| **AI-5** | NOT DONE | `prisma/schema.prisma` (`AiExtraction` model), `src/shared/lib/pk-date.ts` | `AiExtraction` table and Pakistan-day helpers exist, but `src/modules/ai-capture/quota.ts` (50/day enforcement) is not implemented yet. |
| **AI-6** | DONE | `src/modules/ai-capture/components/CaptureView.tsx`, `prisma/schema.prisma` | Raw chat text is never stored in the database, URL, or logged to `console.*` (verified by audit). |
| **AI-7** | DONE | `src/modules/ai-capture/components/ChatInputPanel.tsx` | manual check: "Upload Image" tab is disabled with a `"Soon"` badge on `/capture` |
| **REC-1** | DONE | `src/modules/reconciliation/csv-parser.ts`, `src/app/(app)/reconcile/actions.ts`, `src/modules/reconciliation/components/ReconcileUploadAndMap.tsx` | `tests/unit/reconciliation-sample.test.ts`, manual check: upload `public/sample-settlement.csv` on `/reconcile` |
| **REC-2** | DONE | `src/modules/reconciliation/column-suggest.ts`, `src/modules/reconciliation/components/ReconcileUploadAndMap.tsx` | manual check: Step 2 auto-suggests `CN Number` / `COD Amount` and previews first 5 rows |
| **REC-3** | DONE | `src/shared/lib/tracking.ts`, `src/modules/reconciliation/matcher.ts` | `tests/unit/tracking.test.ts`, `tests/unit/reconciliation-sample.test.ts` (normalizes `" tcs-1005 "` as DUPLICATE) |
| **REC-4** | DONE | `src/modules/reconciliation/csv-parser.ts` (`parseAmount`), `src/modules/reconciliation/matcher.ts` | `tests/unit/reconciliation-sample.test.ts` (parses `"1,950"`, `"Rs. 2,400"`, exact match) |
| **REC-5** | DONE | `src/modules/reconciliation/matcher.ts`, `src/modules/reconciliation/summary.ts`, `src/modules/reconciliation/service.ts` | `tests/unit/reconciliation-sample.test.ts` (`11` matched, `3` mismatch, `3` unmatched, `2` duplicate) |
| **REC-6** | DONE | `src/app/(app)/reconcile/[settlementId]/page.tsx`, `src/modules/reconciliation/components/SettlementResultView.tsx` | manual check: review summary cards, status tabs, and pagination at `/reconcile/[settlementId]` |
| **REC-7** | DONE | `src/modules/reconciliation/service.ts` (`previewPaid`, `applyPaid`), `src/app/(app)/reconcile/actions.ts`, `SettlementResultView.tsx` | `docs/DEMO.md` manual check: 9 updated, 1 already Paid, 1 Returned skipped; 2nd click updates 0 |
| **REC-8** | DONE | `src/modules/reconciliation/repository.ts` (`listSettlements`), `src/modules/reconciliation/components/RecentReconciliationsSection.tsx` | manual check: recent settlements list on `/reconcile` links to `/reconcile/[settlementId]` |
| **DSH-1** | DONE | `src/modules/dashboard/service.ts`, `range.ts`, `trend.ts`, `src/app/(app)/dashboard/page.tsx` | `tests/unit/dashboard-range.test.ts`, `dashboard-trend.test.ts`, `dashboard-service.test.ts`, `scripts/check-dashboard.ts` |
| **DSH-2** | DONE | `src/modules/orders/repository.ts` (`ordersPerDay`), `src/modules/dashboard/components/OrderOverviewChart.tsx` | `tests/unit/orders-stats.test.ts`, `tests/integration/orders-stats.test.ts`, manual check on `/dashboard` |
| **DSH-3** | DONE | `src/modules/dashboard/service.ts` (`statusBreakdown`), `src/modules/dashboard/components/OrdersByStatusCard.tsx` | `tests/unit/dashboard-service.test.ts`, manual check on `/dashboard` |
| **DSH-4** | DONE | `src/app/(app)/dashboard/page.tsx` (`listOrders(..., { pageSize: 5 })`), `src/modules/dashboard/components/RecentOrdersCard.tsx` | manual check: recent 5 orders and `"View all"` link to `/orders` |
| **PUB-1** | DONE | `src/app/(marketing)/page.tsx`, `src/shared/components/marketing/` | `scripts/smoke.ts` (`GET /` returns 200 logged out; redirects to `/dashboard` logged in) |
| **PUB-2** | DONE | `src/app/(marketing)/pricing/page.tsx`, `src/shared/content/marketing.ts` | `scripts/smoke.ts` (`GET /pricing` returns 200 with Free, Basic, Standard) |
| **NFR-1** | DONE | `src/modules/auth/service.ts` (`bcryptjs` cost 10), `src/modules/auth/edge.ts` (JWT session) | `tests/unit/auth-service.test.ts` |
| **NFR-2** | DONE | All module repositories (`userId` first parameter + `where` scoping) | `scripts/check-architecture.ts` (R5), `tests/integration/orders-isolation.test.ts`, `full-isolation.test.ts` |
| **NFR-3** | DONE | `src/modules/auth/schemas.ts`, `src/modules/orders/schemas.ts`, `src/modules/reconciliation/csv-parser.ts` | `tests/unit/auth-schemas.test.ts`, `orders-schemas.test.ts`, `orders-csv.test.ts` |
| **NFR-4** | DONE | `next.config.ts` (security headers), `src/modules/auth/throttle.ts` | `scripts/smoke.ts` (headers check), `tests/unit/auth-throttle.test.ts` |
| **NFR-5** | DONE | `src/app/**`, `src/modules/**`, `.env.example` | `scripts/check-architecture.ts` (R4: 0 `NEXT_PUBLIC_`), console audit (no PII logged) |
| **NFR-6** | PARTIAL | `tests/integration/performance.test.ts` (1,000 orders, 2,000-row CSV) | Benchmark test is implemented and typechecked, but has not been executed yet against a live `TEST_DATABASE_URL` Neon branch. |
| **NFR-7** | DONE | `src/shared/components/layout/`, `src/shared/components/ui/`, all module views | manual check at 360px, 768px, 1280px (mobile bottom nav, card lists, bottom-sheet modals) |
| **NFR-8** | DONE | `src/app/globals.css`, `src/shared/components/ui/`, `OrderOverviewChart.tsx` | Visible green focus rings, modal focus traps + ESC, `prefers-reduced-motion`, WCAG AA tokens, `sr-only` chart table |
| **NFR-9** | DONE | `src/app/globals.css`, all components | `scripts/check-architecture.ts` (R3: 0 blue/indigo/violet/purple/sky/cyan classes or hexes) |
| **NFR-10** | DONE | `src/app/api/health/route.ts`, `.github/workflows/ci.yml`, `package.json` (`vercel-build`) | `scripts/smoke.ts` (`GET /api/health` → 200 `{"status":"ok"}`), `npm run build` |
| **BR-1** | DONE | `src/shared/lib/phone.ts` | `tests/unit/phone.test.ts` |
| **BR-2** | DONE | `src/shared/lib/tracking.ts`, `prisma/schema.prisma` (`@@unique([userId, trackingNumber])`) | `tests/unit/tracking.test.ts`, `tests/integration/orders-isolation.test.ts` |
| **BR-3** | DONE | `src/modules/orders/schemas.ts`, `src/modules/reconciliation/csv-parser.ts` | `tests/unit/orders-schemas.test.ts`, `tests/unit/reconciliation-sample.test.ts` |
| **BR-4** | DONE | `prisma/schema.prisma` (`OrderStatus`), `src/modules/orders/service.ts` (`changeStatus`) | `tests/unit/orders-schemas.test.ts`, `ARCHITECTURE.md` section 12 |
| **BR-5** | DONE | `src/modules/reconciliation/service.ts` (`inspectMatchedOrders`, `applyPaid`) | `docs/DEMO.md` (only explicit seller click marks orders `PAID`; `RETURNED` skipped) |
| **BR-6** | PARTIAL | `csv-import.ts`, `csv-parser.ts`, `ChatInputPanel.tsx` | CSV (2 MB / 2,000 rows) and chat (3,000 chars) limits are enforced; server-side AI 50/day quota is pending Phase 4. |
| **BR-7** | DONE | `src/modules/orders/service.ts` (`getOrderDetail`), `src/modules/orders/components/OrderDetailView.tsx` | manual check: repeat-return warning banner renders when `returnedCount >= 2` on `/orders/[id]` |

## Deviations from the SRS

1. **Permissive status transitions:** Any `OrderStatus` (`PENDING`, `SHIPPED`, `DELIVERED`, `RETURNED`, `PAID`) can transition freely to any other status rather than enforcing a strict state machine, so sellers can correct accidental clicks.
2. **Additional `DUPLICATE` reconciliation row status:** Beyond `MATCHED`, `UNMATCHED`, and `AMOUNT_MISMATCH`, repeated tracking numbers within the same uploaded CSV file are explicitly classified as `DUPLICATE` instead of overwriting or silently ignoring earlier rows.
3. **Global `orderNo` sequence:** `Order.orderNo` uses a global PostgreSQL `autoincrement()` sequence across sellers in the MVP (`#ORD-{orderNo}`), while `Order.id` (`cuid`) and `userId` enforce strict tenant ownership.
4. **Pakistan-day AI quota & dashboard boundaries:** Day boundaries use `Asia/Karachi` (UTC+5) via `startOfPakistanDay` and double `AT TIME ZONE` SQL conversion; AI extraction quota is designed for 50 attempts per Pakistan day (counting failed attempts too once wired).
5. **Settlement CSV header on row 1:** Settlement files must have column headers in the first row (no courier banner/title rows above headers).
6. **Exact amount matching (no tolerance):** Reconciliation requires exact whole-PKR equality between the mapped settlement amount and `Order.totalAmount`; selecting a courier's `Net Payable` column instead of `COD Amount` results in `AMOUNT_MISMATCH`.
7. **Disabled "Soon" placeholders:** Out-of-MVP items ("Reports" in sidebar and "Upload Image" tab in `/capture`) are intentionally shown as disabled with a `"Soon"` badge rather than half-built.
8. **Pending UI routes & AI backend:** Dedicated `/orders/new`, `/orders/[id]`, `/orders/[id]/edit` UI routes and the server-side Groq AI extraction provider/quota (`AI-2`, `AI-5`) remain to be wired; their backend primitives (`orders/service.ts`, `AiExtraction` model, `pk-date.ts`) are already in place.
