# CODSync — Known Limitations & Future Work

This document records the current scope boundaries and honest limitations of the CODSync MVP.

## Known Limitations

1. **Single seller role only:** Every account owns its own isolated data (`userId`). There is no multi-staff team/workspace role system yet.
2. **No live courier APIs:** Order tracking and settlements are handled via manual entry and CSV uploads; CODSync does not call TCS, Leopards, PostEx, or Trax APIs.
3. **No real billing or enforced plan limits:** The `/pricing` page is illustrative for the university project. No payment gateway is connected and plan limits are not enforced in code.
4. **AI Chat-to-Order backend not wired yet:** The `/capture` UI review flow and order saving (`createOrderAction`) work, but the server-side Groq LLM provider, prompt, and 50/day database quota enforcement are not implemented yet.
5. **Dedicated order form/detail routes pending:** Creating, viewing, editing, and repeat-return customer warning logic exist in the `orders` service and Server Actions, and `/orders` supports listing, filtering, status changes, deleting, and CSV import, but dedicated `/orders/new`, `/orders/[id]`, and `/orders/[id]/edit` UI pages are not built yet.
6. **Settlement CSV header must be on row 1:** Courier exports that include title banners or blank metadata rows above the column headers must have those top rows removed before upload.
7. **Exact amount matching (no fee tolerance):** Reconciliation matches the uploaded settlement amount strictly against the order's `totalAmount`. Selecting a courier's `Net Payable` column (after delivery/COD fee deductions) instead of the `COD Amount` column causes `AMOUNT_MISMATCH` rows.
8. **Groq free-tier rate limits:** Once the Groq provider is enabled, extraction throughput is subject to Groq free-tier rate limits and per-seller daily quota (50/day).
9. **In-request CSV limit (2 MB / 2,000 rows):** Order CSV imports and settlement CSV uploads are capped at 2 MB and 2,000 rows so they complete synchronously inside a single serverless request without a background job queue.
10. **Pakistan time zone only:** All day boundaries, dashboard buckets, and date formatting are fixed to `Asia/Karachi` (UTC+5).
11. **English-only UI:** Interface labels and messages are in English (though pasted chats may contain Roman Urdu once AI extraction is wired).
12. **No email verification or password reset:** Registration activates the account immediately without sending confirmation emails, and there is no forgot-password email flow.
13. **Database-backed throttling per IP + email:** Login throttling (8 failures / 15 min per `${ip}|${email}`) and registration throttling (10 attempts / hour per IP) rely on PostgreSQL (`AuthAttempt`) and request IP headers rather than Redis.
14. **Public demo credentials:** The demo account (`demo@codsync.test` / `Demo12345!`) is documented for grading and testing and must never be seeded on a database containing real seller data.

## Future Work (Aligned with SRS Section 11)

- **Server-side AI Chat-to-Order & Image OCR:** Wire Groq (with Gemini fallback) for Roman Urdu / English chat extraction, enforce the 50/day `AiExtraction` quota, and add screenshot/image OCR extraction ("Upload Image" tab).
- **Dedicated Order Detail & Customer History Pages:** Complete `/orders/new`, `/orders/[id]` (with repeat-return warnings and past customer orders), `/orders/[id]/edit`, and a full `/customers` directory.
- **Direct Courier API Integrations:** Pull live parcel tracking statuses and settlement statements directly from Pakistani couriers (TCS, Leopards, PostEx, Trax).
- **WhatsApp Business API Integration:** Automatic inbound order capture and customer status notifications without manual copy-paste.
- **Automated Fee & Deduction Reconciliation:** Support configurable courier delivery-fee and tax tolerance rules so net-payable statements can reconcile automatically.
- **Background CSV Processing:** Offload large (>2,000 row) imports and settlements to an async job queue with progress status.
- **Reports & Exports:** Enable the Reports section with downloadable monthly COD revenue, return-rate, and courier-performance PDF/CSV reports.
- **Multi-User Workspaces & Roles:** Support staff accounts (owner, dispatcher, accountant) with role-based permissions.
- **Account Recovery & Billing:** Add email verification, password reset flows, and real subscription billing (JazzCash / EasyPaisa / Stripe).
