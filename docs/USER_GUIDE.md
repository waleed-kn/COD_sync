# CODSync — Seller User Guide

Welcome to CODSync. This guide shows how to manage your Cash-on-Delivery (COD) orders and verify courier payments step by step.

## 1. Getting Started

1. Open CODSync and click **Get started free** to create your account (or **Log in** if you already have one).
2. Enter your store or personal name, email address, and a password of at least 8 characters.
3. After signing in, you land on your **Dashboard**.

[Screenshot: login and dashboard overview]

## 2. Adding an Order (Three Ways)

### Way 1: AI Chat to Order (`/capture`)
1. Open **Chat to Order** from the sidebar (or bottom bar on mobile).
2. Paste your customer's WhatsApp or Instagram message into the chat box (up to 3,000 characters).
3. Click **Extract Order**.
4. Review the filled form on the right. Any field that could not be found stays empty with a soft orange hint — fill it in yourself.
5. Click **Save Order**. Nothing is saved until you click **Save Order**.

[Screenshot: AI chat to order review screen]

### Way 2: Bulk CSV Import (`/orders` → Import)
1. Open **Orders** and click **Import** (or click the **CSV Import** tab on **Chat to Order**).
2. Click **Download sample CSV** if you want a template with the exact column names.
3. Drag and drop your `.csv` file (max 2 MB, up to 2,000 rows).
4. Click **Upload & Continue**.
5. Review the summary showing how many orders imported and if any rows had errors (such as a missing phone number or invalid amount).

[Screenshot: import orders modal]

### Way 3: Manual Order Entry
- You can enter order details directly into the form on **Chat to Order** (without pasting a chat) and click **Save Order** to create a single manual order.
- Pakistani phone numbers in any common format (`0300-1234567`, `+92 300 1234567`, `03001234567`) are automatically formatted and matched to the same customer.

## 3. Managing Orders & Changing Status

1. Open **Orders** (`/orders`) to view all your orders.
2. Use the search box to find an order by order number (`#ORD-1048`), customer name, phone number, product, or tracking number.
3. Click **Filter** to narrow orders by status (`Pending`, `Shipped`, `Delivered`, `Returned`, `Paid`) or courier.
4. Click the three-dot menu (**⋮**) on any order to **Change status** or **Delete** it.
5. On mobile screens, each order appears as a clean card so you never need to scroll sideways.

[Screenshot: orders list]

## 4. Customer Repeat-Return Warning

CODSync links every order to a customer using their normalized Pakistani phone number. When a customer has **2 or more Returned orders**, CODSync flags them as a repeat-return risk so you can confirm the order by phone before dispatching.

## 5. Reconciling a Courier Settlement Statement

1. Open **Reconciliation** (`/reconcile`).
2. **Step 1 — Upload CSV:** Drag and drop your courier settlement `.csv` file (max 2 MB, up to 2,000 rows), then click **Continue**.
3. **Step 2 — Map Columns:**
   - Choose your **Tracking Number** column (for example, `CN Number` or `Tracking`).
   - Choose your **Settlement Amount** column — **always pick the gross `COD Amount` column, NOT `Net Payable`**.
   - *Why not `Net Payable`?* Couriers deduct delivery charges and taxes from `Net Payable`, so `Net Payable` is always lower than the order's COD amount and will flag every order as an Amount Mismatch.
   - Check the 5-row preview table at the bottom to be sure your columns look right, then click **Start Reconciliation**.
4. **Step 3 — Review Results:**
   - **Matched (green):** Tracking number found and amount matches your order exactly.
   - **Amount Mismatch (soft red):** Tracking number found, but the courier's amount differs from your order total.
   - **Unmatched (terracotta):** Tracking number in the courier file was not found in your CODSync orders.
   - **Duplicates:** The same tracking number appeared more than once in the uploaded file.
5. Click **Mark matched orders as Paid** and confirm in the popup. CODSync updates eligible matched orders to `Paid`, skips orders already `Paid` or `Returned`, and is safe if clicked twice.

[Screenshot: reconciliation column mapping and results]

## 6. Reading Your Dashboard

1. Open **Dashboard** (`/dashboard`).
2. Pick **7 days**, **30 days**, or **90 days** at the top right to change the time window (all days follow Pakistan Standard Time).
3. **Top 5 Cards:** Track Total Orders, Delivered (`Delivered` + `Paid`), Returned, COD Amount (PKR), and Unmatched Payments, each compared against the previous equal period.
4. **Order Overview Chart:** Compare daily total orders (sage green) against daily returns (terracotta).
5. **Orders by Status & Recent Orders:** See how your current period breaks down across all five statuses and jump straight into your latest orders.

[Screenshot: dashboard metrics and chart]

## 7. Frequently Asked Questions

**What if the AI gets a field wrong?**
Every field in the Extracted Order form is editable. Fix any name, phone, address, product, or PKR amount before clicking **Save Order**.

**What if a row is Unmatched during reconciliation?**
Check that the order exists in CODSync and has the exact same tracking number saved (spaces and uppercase/lowercase are ignored automatically). If the order was never added, add it first and re-upload if needed.

**What if my courier CSV file has title or summary lines at the top?**
CODSync expects the column header row (like `CN Number, Consignee, COD Amount`) to be on **row 1**. Open the file in Excel or Google Sheets, delete any banner/title rows above the column headers, save as `.csv`, and upload again.
