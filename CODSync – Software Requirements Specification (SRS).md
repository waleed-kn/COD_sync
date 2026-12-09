# CODSync – Software Requirements Specification (SRS)

**A Cash-on-Delivery Order and Payment Reconciliation Platform for Online Sellers**

City University of Science and Information Technology (CUSIT), Department of Software Engineering Course: Web Engineering – Major Project Submitted by: Muhammad Waleed (Reg. No. 16799) Submitted to: Kazim Ullah Version 1.0 | Date: 09/12/2026

## 1. Introduction

### 1.1 Purpose

This document specifies the software requirements for CODSync, a web-based SaaS platform that helps small online sellers in Pakistan manage cash-on-delivery (COD) orders and verify courier payments. It is the reference for design, implementation, testing and final evaluation of the project.

### 1.2 Scope

CODSync lets a seller:

- capture orders from pasted customer chats using AI assistance, manually, or by CSV import;
- track each order through a simple status lifecycle;
- upload a courier settlement CSV and see which payments match saved orders;
- view a dashboard of order and payment summaries.

CODSync does not replace courier services, provide live parcel tracking, integrate with courier or WhatsApp APIs, process real subscription payments, or act as a full e-commerce store.

### 1.3 Definitions, Acronyms and Abbreviations

| Term | Meaning |
| --- | --- |
| COD | Cash on Delivery |
| SaaS | Software as a Service |
| MVP | Minimum Viable Product |
| Seller | The registered business owner using CODSync |
| Settlement | A courier's payment statement, uploaded as a CSV file |
| Tracking number | Courier-issued parcel identifier used to match orders and settlement rows |
| PKR | Pakistani Rupee |
| SRS | Software Requirements Specification |
| ORM | Object-Relational Mapping |
| JWT | JSON Web Token |

### 1.4 References

1. CODSync Major Project Proposal, 30/11/2026.
2. IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications (used as a structural guide).
3. Next.js, Prisma, Neon, Auth.js, Groq, Zod, Papa Parse and Recharts official documentation.

### 1.5 Document Overview

Section 2 describes the product in general. Section 3 lists the functional requirements by module. Sections 4 to 6 cover interfaces, data and non-functional requirements. Section 7 lists business rules, Section 8 the architectural constraints, Section 9 the use cases, and Section 10 the acceptance criteria and traceability.

## 2. Overall Description

### 2.1 Product Perspective

CODSync is a new, self-contained web application. It is built as a **modular monolith**: one Next.js application and one PostgreSQL database, with the code divided into independent business modules (auth, customers, orders, ai-capture, reconciliation, dashboard). It depends on one external service, the Groq API, for AI extraction.

### 2.2 Product Functions (Summary)

1. Seller registration, login and protected workspace.
2. AI-assisted chat-to-order extraction with mandatory seller review.
3. Order management: create, view, edit, delete, search, filter, import.
4. Order status tracking: Pending, Shipped, Delivered, Returned, Paid.
5. COD reconciliation using a courier settlement CSV.
6. Customer history and repeat-return warning.
7. Dashboard with summary cards and charts.
8. Static pricing page demonstrating the SaaS model.

### 2.3 User Classes and Characteristics

| User class | Description | Technical skill |
| --- | --- | --- |
| Seller | Small social-commerce business owner (clothing, cosmetics, accessories, home business) who receives orders via WhatsApp, Instagram or Facebook and ships using COD couriers. The only role in the MVP. | Low to moderate; often works from a phone |

Staff accounts and a platform administrator are excluded from the MVP.

### 2.4 Operating Environment

- Client: any modern browser (Chrome, Edge, Firefox, Safari) on desktop or mobile.
- Server: Next.js application deployed on Vercel.
- Database: PostgreSQL hosted on Neon.
- External service: Groq API over HTTPS.

### 2.5 Design and Implementation Constraints

- Technology stack: Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma, PostgreSQL (Neon), Auth.js, Groq API, Zod, Papa Parse, Recharts, Vercel, GitHub Actions.
- The Groq API key must remain server-side.
- The project must run on free tiers (zero budget).
- The system must follow the modular monolith rules in Section 8.
- The MVP must be completed within the academic project timeline.

### 2.6 Assumptions and Dependencies

- Sellers have internet access and a modern browser.
- Courier settlement statements are available as CSV files and contain a tracking number and an amount column.
- The Groq API and Neon free tiers remain available during development and demonstration.
- Pasted chats are mainly in English, Roman Urdu or a mix of both.

## 3. Functional Requirements

Priority: **H** = High (core flow), **M** = Medium, **L** = Low (cut first if time is short).

### 3.1 Authentication Module (auth)

| ID | Requirement | Priority |
| --- | --- | --- |
| AUTH-1 | The system shall allow a seller to register with name, email and password. | H |
| AUTH-2 | The system shall require a unique email and a password of at least 8 characters, and shall store only a bcrypt hash of the password. | H |
| AUTH-3 | The system shall allow a seller to log in with email and password and to log out. | H |
| AUTH-4 | The system shall redirect unauthenticated visitors from all protected pages (/dashboard, /orders, /capture, /reconcile) to /login. | H |
| AUTH-5 | The system shall filter every seller-data database query by the authenticated seller's user ID, enforced on the server. | H |

### 3.2 Customers Module (customers)

| ID | Requirement | Priority |
| --- | --- | --- |
| CUS-1 | The system shall identify a customer by the combination of seller ID and normalized phone number. | H |
| CUS-2 | When an order is saved, the system shall create the customer if new or reuse the existing customer. | H |
| CUS-3 | The order detail page shall show the customer's previous orders. | M |
| CUS-4 | The system shall display a repeat-return warning when the customer has two or more orders with status RETURNED. | L |

### 3.3 Orders Module (orders)

| ID | Requirement | Priority |
| --- | --- | --- |
| ORD-1 | The system shall allow creating an order with customer name, phone, address, product, quantity, total amount (PKR), and optional courier name and tracking number. | H |
| ORD-2 | The system shall allow viewing, editing and deleting an order. Deletion shall require confirmation. | H |
| ORD-3 | The system shall list orders with search (customer name, phone, tracking number), status filter and pagination. | H |
| ORD-4 | The system shall support the status lifecycle PENDING, SHIPPED, DELIVERED, RETURNED and PAID, changeable from the list and the detail page. | H |
| ORD-5 | The system shall import orders from a CSV file, validate each row, import valid rows, and report failed rows with reasons. | M |
| ORD-6 | The system shall offer a downloadable sample CSV template for order import. | L |

### 3.4 AI Capture Module (ai-capture)

| ID | Requirement | Priority |
| --- | --- | --- |
| AI-1 | The system shall allow the seller to paste a customer conversation and request extraction. | H |
| AI-2 | The server shall call the Groq API and obtain customer name, phone, address, product, quantity and total amount. | H |
| AI-3 | The system shall validate the AI output with Zod. If the output is invalid or incomplete, it shall show an error and allow manual entry. | H |
| AI-4 | The system shall show extracted values in an editable form and shall not save anything until the seller confirms. | H |
| AI-5 | The Groq API key shall be used only in server-side code and never sent to the browser. | H |
| AI-6 | The extraction shall handle English, Roman Urdu and mixed text. Fields not present in the chat shall be left empty and never invented. | M |
| AI-7 | The system shall limit pasted text to 3,000 characters. | M |

### 3.5 Reconciliation Module (reconciliation)

| ID | Requirement | Priority |
| --- | --- | --- |
| REC-1 | The system shall allow the seller to upload a courier settlement CSV file. | H |
| REC-2 | The system shall let the seller select which CSV column contains the tracking number and which contains the amount. | H |
| REC-3 | The system shall normalize tracking numbers (trim whitespace, uppercase) on both sides before matching. | H |
| REC-4 | The system shall classify each row as MATCHED, UNMATCHED or AMOUNT MISMATCH (tracking number found but amount differs from the order total). | H |
| REC-5 | The result screen shall show the three groups with counts and total amounts. | H |
| REC-6 | The system shall allow the seller to mark matched orders as PAID. | M |
| REC-7 | The system shall save each upload as a Settlement with its rows so that past uploads can be viewed. | M |
| REC-8 | The system shall flag duplicate tracking numbers within the same uploaded file. | L |

### 3.6 Dashboard Module (dashboard)

| ID | Requirement | Priority |
| --- | --- | --- |
| DSH-1 | The dashboard shall show cards for total orders, delivered orders, returned orders, total COD amount and unmatched payments. | H |
| DSH-2 | The dashboard shall show a chart of orders by status. | M |
| DSH-3 | The dashboard shall show a chart of orders per day for the last 30 days. | L |
| DSH-4 | All dashboard figures shall be computed only from the authenticated seller's data. | H |

### 3.7 Public Pages

| ID | Requirement | Priority |
| --- | --- | --- |
| PUB-1 | The system shall provide a static pricing page showing the Free (PKR 0), Basic (PKR 1,500) and Standard (PKR 3,500) plans, clearly marked as a demonstration with preliminary prices. | M |
| PUB-2 | The system shall provide a landing page linking to registration and login. | M |

## 4. External Interface Requirements

### 4.1 User Interfaces

- Responsive layout built with Tailwind CSS, usable on phone screens of about 360 px width and above.
- Every form shall show field-level validation messages.
- Screens: Landing, Register, Login, Dashboard, Orders list, Order form (new/edit), Order detail, AI capture, CSV import, Reconciliation upload and column mapping, Reconciliation result, Pricing.

### 4.2 Hardware Interfaces

None. The system runs entirely in the cloud and is accessed through a browser.

### 4.3 Software Interfaces

| Interface | Purpose |
| --- | --- |
| PostgreSQL (Neon) via Prisma | Persistent storage of all data |
| Groq API (HTTPS, JSON) | AI extraction of order fields from chat text |
| Auth.js (Credentials provider, JWT sessions) | Seller authentication |

### 4.4 Communication Interfaces

All communication uses HTTPS. Browser-to-server calls use Next.js Server Actions and Route Handlers. Server-to-Groq calls use the Groq HTTPS API.

### 4.5 File Interfaces

**Order import CSV** (header row required): customerName, phone, address, product, quantity, totalAmount, courierName (optional), trackingNumber (optional).

**Settlement CSV**: any column layout, provided it contains one column of tracking numbers and one column of amounts, which the seller selects (REC-2).

Limits: maximum 2 MB and 2,000 rows per file.

## 5. Data Requirements

### 5.1 Entities

| Entity | Key attributes |
| --- | --- |
| User | id, name, email (unique), passwordHash, createdAt |
| Customer | id, userId, name, phone (normalized), createdAt; unique (userId, phone) |
| Order | id, userId, customerId, product, quantity, totalAmount, address, courierName, trackingNumber, status, createdAt, updatedAt |
| Settlement | id, userId, fileName, uploadedAt |
| SettlementRow | id, settlementId, trackingNumber, amount, orderId (null if unmatched) |

### 5.2 Relationships

- A User has many Customers, Orders and Settlements.
- A Customer has many Orders.
- A Settlement has many SettlementRows.
- A SettlementRow optionally references one Order.

### 5.3 Data Integrity Rules

- Deleting a User deletes all of that user's data (cascade).
- Order status is limited to PENDING, SHIPPED, DELIVERED, RETURNED, PAID.
- Amounts are stored as whole PKR integers.

## 6. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-1 | Security | Passwords are hashed with bcrypt. Sessions use Auth.js JWT. Secrets are stored in environment variables only. All input is validated with Zod on the server. |
| NFR-2 | Data isolation | A seller shall never be able to read or modify another seller's data. This shall be verified with a two-account test. |
| NFR-3 | Usability | Responsive on mobile and desktop. Clear error and success messages. A new seller should be able to save a first order within 3 minutes. |
| NFR-4 | Performance | Order list pages shall respond within 2 seconds for up to about 1,000 orders per seller. |
| NFR-5 | Limits | CSV uploads up to 2 MB and 2,000 rows. Pasted chat up to 3,000 characters. |
| NFR-6 | Reliability | Invalid input, malformed CSV files and AI failures shall produce readable error messages and never crash the application. |
| NFR-7 | Maintainability | Code follows the modular monolith rules in Section 8 and is written in TypeScript. |
| NFR-8 | Cost | The system runs on free tiers of Vercel, Neon and Groq. |
| NFR-9 | Quality assurance | GitHub Actions runs lint and build checks on every push. |
| NFR-10 | Privacy | Customer phone numbers and addresses are visible only to the owning seller and are never sent to the AI service beyond the pasted chat text the seller chose to submit. |

## 7. Business Rules

| ID | Rule |
| --- | --- |
| BR-1 | Phone numbers are normalized to the format 92XXXXXXXXXX. For example, 0300-1234567, +92 300 1234567 and 03001234567 all become 923001234567. |
| BR-2 | Order amounts are whole numbers of PKR greater than 0. |
| BR-3 | Order quantity is a whole number of at least 1. |
| BR-4 | A tracking number, when present, is unique per seller. |
| BR-5 | AI output is advisory. Only the seller's confirmation in the review step creates an order. |
| BR-6 | An order becomes PAID only by seller action, either manually or through the reconciliation screen. |
| BR-7 | A repeat-return warning appears when a customer has two or more RETURNED orders. |

## 8. Architectural Constraints (Modular Monolith)

1. The system is one deployable Next.js application with one database.
2. Code is divided into modules: auth, customers, orders, ai-capture, reconciliation, dashboard.
3. Each module exposes a public interface only through its own index.ts. Other modules may import only from that file.
4. Only the owning module reads or writes its own tables. For example, reconciliation marks an order as paid by calling a function of the orders module, not by updating the Order table directly.
5. Route files in the app directory contain no business logic. They call module functions and render results.
6. Dependencies flow downward only: pages, then dashboard / reconciliation / ai-capture, then orders, then customers, then auth and shared code. Circular dependencies are not allowed.
7. Generic utilities (database client, phone normalizer, shared UI components) live in the shared directory.

## 9. Use Cases

### UC-1: Register and log in

- **Actor:** Seller
- **Main flow:** Seller opens Register, enters name, email and password, submits. System creates the account and signs the seller in. Seller is taken to the dashboard.
- **Alternate flow:** Email already exists, so the system shows an error.

### UC-2: Capture an order with AI

- **Actor:** Seller
- **Precondition:** Seller is logged in.
- **Main flow:** Seller pastes a chat and clicks Extract. System sends the text to Groq, validates the response, and shows an editable form. Seller reviews, edits and confirms. System saves the order and links or creates the customer.
- **Alternate flow:** AI response is invalid or Groq is unavailable, so the system shows an error and offers manual entry.

### UC-3: Manage orders

- **Actor:** Seller
- **Main flow:** Seller opens the orders list, searches or filters, opens an order, edits fields or changes its status, or deletes it after confirmation.

### UC-4: Import orders from CSV

- **Actor:** Seller
- **Main flow:** Seller uploads a CSV file. System validates each row, imports valid rows and shows a report of imported and failed rows with reasons.

### UC-5: Reconcile courier payments

- **Actor:** Seller
- **Main flow:** Seller uploads a settlement CSV, selects the tracking-number and amount columns, and submits. System matches rows to orders and shows MATCHED, UNMATCHED and AMOUNT MISMATCH groups. Seller marks matched orders as PAID.
- **Alternate flow:** File is too large or the columns are invalid, so the system shows an error.

### UC-6: View dashboard

- **Actor:** Seller
- **Main flow:** Seller opens the dashboard and sees summary cards and charts for their own data.

## 10. Acceptance Criteria and Traceability

### 10.1 Final demonstration checklist

1. Register and log in (AUTH-1 to AUTH-4).
2. Paste a chat, extract, edit and save an order (AI-1 to AI-4, CUS-2).
3. Add orders manually and import a CSV (ORD-1, ORD-5).
4. Change statuses to SHIPPED and DELIVERED (ORD-4).
5. Upload the settlement CSV, map columns, and review matched, unmatched and mismatched rows (REC-1 to REC-5).
6. Mark matched orders as PAID (REC-6).
7. Confirm the dashboard figures update (DSH-1 to DSH-4).
8. Log in as a second seller and confirm none of the first seller's data is visible (AUTH-5, NFR-2).

### 10.2 Test data

- 10 sample chats (English, Roman Urdu, mixed) with expected extraction results. Target: at least 8 of 10 extracted correctly.
- 1 order import CSV of about 20 rows including 3 deliberately invalid rows.
- 1 settlement CSV of about 20 rows containing matched, unmatched, mismatch and duplicate cases.
- 2 test seller accounts.

### 10.3 Traceability to proposal features

| Proposal feature | Requirements |
| --- | --- |
| 1 Authentication | AUTH-1 to AUTH-4 |
| 2 Seller workspace | AUTH-5, NFR-2 |
| 3 AI order extraction | AI-1 to AI-7 |
| 4 Order management | ORD-1 to ORD-6 |
| 5 Order status tracking | ORD-4, BR-6 |
| 6 COD reconciliation | REC-1 to REC-8 |
| 7 Basic customer history | CUS-1 to CUS-4 |
| 8 Dashboard | DSH-1 to DSH-4 |
| Pricing page (SaaS model) | PUB-1 |

## 11. Out of Scope and Future Enhancements

**Out of scope for the MVP:** live courier booking and tracking, courier API integrations, WhatsApp or Instagram integration, real subscription billing, staff roles and admin dashboard, machine-learning return prediction, inventory and accounting, mobile app.

**Future enhancements:** courier APIs for automatic status updates, WhatsApp Business API for order confirmation, real billing and payment gateway, staff accounts with permissions, advanced analytics and reports, return-risk model once enough data exists, Urdu interface and mobile app.

## 12. Revision History

| Version | Date | Author | Description |
| --- | --- | --- | --- |
| 1.0 | 09/12/2026 | Muhammad Waleed | Initial SRS derived from the approved proposal |
