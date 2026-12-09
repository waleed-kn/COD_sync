# CODSync Demo & Reconciliation Verification Guide

This guide walks through seeding the repeatable demo dataset and verifying the full courier settlement reconciliation flow by hand.

## 1. Seed the development database

Make sure `.env` points to your **development** database (the seed refuses to run if `NODE_ENV=production` or if `DATABASE_URL` contains `prod`), then run:

```bash
npm run seed
```

The seed is **idempotent**: every run deletes the existing demo seller (`demo@codsync.test`) along with all cascaded customers, orders, and settlements, then recreates 18 fresh orders (each with its own Pakistani customer):

- `TCS-1001` to `TCS-1007` (7 orders): `DELIVERED` — match the settlement CSV
- `TCS-1008` to `TCS-1009` (2 orders): `SHIPPED` — match the settlement CSV
- `TCS-1010` (1 order): `RETURNED` — matches the settlement CSV amount, skipped when marking paid
- `TCS-1011` (1 order): `PAID` — matches the settlement CSV amount, already paid
- `TCS-1012` to `TCS-1014` (3 orders): `DELIVERED` — settlement amounts differ (`-150`, `-200`, `+100` PKR)
- `TCS-1015` to `TCS-1018` (4 orders): `SHIPPED` — not present in the settlement CSV

## 2. Sign in as the demo seller

Start the dev server (`npm run dev`), open `/login`, and sign in with:

- **Email:** `demo@codsync.test`
- **Password:** `Demo12345!`

## 3. Upload `public/sample-settlement.csv`

1. Navigate to **Reconciliation** (`/reconcile`).
2. Upload `public/sample-settlement.csv` (20 data rows).
3. Click **Continue** to move to **Step 2: Map Columns**.
4. Confirm the column mapping:
   - **Tracking Number:** `CN Number`
   - **Settlement Amount:** `COD Amount`
   - *(Tip: if you intentionally map **Settlement Amount** to `Net Payable` instead, every matched order drops to `AMOUNT_MISMATCH` and **Matched** becomes `0`.)*
5. Click **Start Reconciliation**.

## 4. Expected reconciliation results

On the settlement result page (`/reconcile/[settlementId]`), you should see:

- **Total saved rows:** `19` (plus `1` skipped row for the empty `CN Number` on row 21; `20` data rows in the CSV)
- **Matched:** `11` (`TCS-1001` through `TCS-1011`)
- **Amount Mismatch:** `3` (`TCS-1012`, `TCS-1013`, `TCS-1014`)
- **Unmatched:** `3` (`LEO-9001`, `LEO-9002`, `LEO-9003`)
- **Duplicates:** `2` (repeat `TCS-1002` and normalized `" tcs-1005 "`)

## 5. Mark matched orders as Paid

1. Click **Mark matched orders as Paid** and confirm in the modal.
2. Expected first-click result:
   - **9 orders updated** to `PAID` (`TCS-1001`–`TCS-1009`)
   - **1 already Paid** (`TCS-1011`)
   - **1 Returned skipped** (`TCS-1010`)
3. Click **Mark matched orders as Paid** a second time:
   - **0 orders updated** (the confirmation modal / toast confirms nothing left to update, proving the action is idempotent).

## 6. Verify Dashboard KPIs with the ground-truth checker

The seed places the 18 orders on consecutive past Pakistan days at 12:00 PM PKT (`TCS-1001` yesterday through `TCS-1018` 18 days ago). You can cross-check `/dashboard` against an independent Prisma query script that does not import from `src/modules`:

```bash
npm run check:dashboard -- demo@codsync.test 30d
```

Pass `7d`, `30d` (default), or `90d` as the second argument and compare the printed current and previous window numbers directly against the `/dashboard?range=...` cards.
