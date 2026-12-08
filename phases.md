# phases.md — Project Phases (Solo Developer Plan)
## SmartElectro Assistant for Shahmeer Electronics

Client: **Shahmeer Electronics**, Phero Mor, Bhagtanwala, Sargodha (Owner/Manager: Mr. Tayyab Shamsher). Supervisor: Mr. Adeel Shahzad.
Developer: **one person (you)** does both **Backend (BE)** and **Frontend (FE)**.
Week 1 starts **Tue 08 Dec 2026**. Week n = 08 Dec 2026 + 7×(n−1) days.

**Tech stack (fixed):** Next.js (App Router, TypeScript) · Prisma · PostgreSQL · Mailpit (local email) · Resend (production email).
Required integrations from the documentation (not replaceable): Meta WhatsApp Cloud API, JazzCash (sandbox first), Gemini API via provider adapter.
Modules come from documentation Sec. 1.13 (Components 1–8 + optional 9). Related files: Agents.md, rules.md, status.md, progress.md, BRD, PRD, SRS.

> **Note (Roman Urdu):** Pehle wali phases.md 3 logon ke liye thi. Ye version akele developer ke liye hai: har module mein **[BE]** (backend) aur **[FE]** (frontend) kaam alag likhe hain, aur modules ek ke baad ek aate hain.

---

## 0. Solo-plan assumptions (please read)
| Item | Value |
|---|---|
| Effort | ~900 hours is the documented estimate (Activity-Based Costing: 900 h). One person in 24 weeks needs **about 38–40 hours/week**. |
| Order | Modules are built **one after another** (no parallel tracks). |
| Changes vs the 3-person plan | Contingency weeks removed; evaluation shortened to 1 week; **handover moved to Week 23**, defence prep Week 24. |
| If you only have 15 h/week | The plan will not fit. Use the cut list in Section 9 or ask the supervisor for more time. |
| Auth suggestion | Auth.js (credentials + email verification) with Prisma adapter; verification emails via Resend (Mailpit locally). Replaces Supabase Auth in the documentation. **Confirm this.** |
| Background jobs | Jobs table in PostgreSQL via Prisma, worker uses `FOR UPDATE SKIP LOCKED` (no Redis, since it is not in your stack). |

---

## 1. Overview

| Product phase | Scope | Weeks | Dates |
|---|---|---|---|
| **Phase I** Core Conversational Commerce and Store Operations | All required features incl. automated reminders | Weeks 1–23 | 08 Dec 2026 – 17 May 2027 |
| **Phase II** Optional Voice Understanding | Voice notes → speech-to-text | only if ahead of schedule | after Week 21 |
| **Phase III** Multi-branch and Enterprise Expansion | Future, excluded | after handover | — |
| Defence preparation | Rehearsal, essential fixes only | Week 24 | 18 May – 24 May 2027 |

## 2. Delivery stages and module order

| Stage | Weeks | Dates | Module / work | Mostly |
|---|---|---|---|---|
| P1.1 | Weeks 1–2 | 08 Dec – 21 Dec 2026 | Setup, requirements, mock data, account requests (Activity A) | BE |
| P1.2 | Week 3 | 22 Dec – 28 Dec 2026 | Architecture and integration checks (Activity B) | BE |
| P1.3 | Week 4 | 29 Dec 2026 – 04 Jan 2027 | **Module 2** Auth, roles, staff/owner access | BE+FE |
| P1.4 | Weeks 5–6 | 05 Jan – 18 Jan 2027 | **Module 3** Product and inventory records | BE (FE admin) |
| P1.5 | Weeks 7–8 | 19 Jan – 01 Feb 2027 | **Module 1** Customer web application | FE |
| P1.6 | Weeks 9–11 | 02 Feb – 22 Feb 2027 | **Module 4** Multilingual conversation service + web chat | BE (FE chat UI) |
| P1.7 | Weeks 12–13 | 23 Feb – 08 Mar 2027 | **Module 5** WhatsApp integration and history | BE |
| P1.8 | Weeks 14–16 | 09 Mar – 29 Mar 2027 | **Module 6** Orders and payments | BE+FE |
| P1.9 | Weeks 17–18 | 30 Mar – 12 Apr 2027 | **Module 7** Installments and reminders | BE+FE |
| P1.10 | Weeks 19–20 | 13 Apr – 26 Apr 2027 | **Module 8** Business analytics | BE+FE |
| P1.11 | Week 21 | 27 Apr – 03 May 2027 | Integration and real-data import (Activity K) | BE |
| P1.12 | Week 22 | 04 May – 10 May 2027 | Acceptance and evaluation (Activity M) | Both |
| P1.13 | Week 23 | 11 May – 17 May 2027 | Defect fixes, freeze, handover (N + O) | Both |
| Reserve | Week 24 | 18 May – 24 May 2027 | Defence preparation (P) | — |

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title Solo plan (Week 1 = 2026-12-08)
  section Setup
  Setup and integration checks :a, 2026-12-08, 21d
  section Modules
  M2 Auth and roles            :b, 2026-12-29, 7d
  M3 Product and inventory     :c, 2027-01-05, 14d
  M1 Customer web app          :e, 2027-01-19, 14d
  M4 Conversation service      :f, 2027-02-02, 21d
  M5 WhatsApp and history      :g, 2027-02-23, 14d
  M6 Orders and payments       :h, 2027-03-09, 21d
  M7 Installments and reminders:i, 2027-03-30, 14d
  M8 Analytics                 :j, 2027-04-13, 14d
  section Finish
  Integration and import       :k, 2027-04-27, 7d
  Evaluation                   :l, 2027-05-04, 7d
  Fix, freeze, handover        :m, 2027-05-11, 7d
  Defence prep                 :n, 2027-05-18, 7d
```

---

## 3. Setup stages

### P1.1 Setup and requirements — Weeks 1–2 (08 Dec – 21 Dec 2026)
**[BE]**
- [x] Repository, Git, and `.gitignore` are present
- [ ] Add `.env.example` (no secrets)
- [ ] `docker-compose.yml`: PostgreSQL + Mailpit (UI :8025, SMTP :1025)
- [x] Initialize Prisma with a basic `User` model and create the initial migration
- [ ] Expand the schema to cover the Domain Model (ProductVariant, InventoryMovement, Reservation, Order, OrderItem, Payment, Refund, InstallmentPlan, InstallmentSchedule, Expense, Conversation, Message, Job, AuditEvent, StorePolicy)
- [ ] Money as `Decimal`; UTC timestamps; Asia/Karachi helpers
- [ ] Email wrapper `src/lib/email`: Mailpit (SMTP) in dev, Resend in prod
- [ ] Seed script: ≥200 variants, ≥1,000 mock sales lines, expenses, installment records
- [ ] Reference workbook (Excel) for report totals
**[FE]**
- [x] Next.js App Router starter, Tailwind, and base layout
- [ ] Finish RTL-ready CSS and the project-specific UI
**Requirements work**
- [ ] Meet Mr. Tayyab Shamsher: confirm reporting rules, installment plans/eligibility, CSV fields, delivery rules
- [ ] Apply for WhatsApp Business and JazzCash sandbox access
**Exit (MS1):** scope and reporting rules agreed; mock data and import fields defined; account setup started.

### P1.2 Architecture and integration checks — Week 3 (22 Dec – 28 Dec 2026)
**[BE]**
- [ ] Deploy Next.js build, run a Prisma query on hosted PostgreSQL
- [ ] WhatsApp webhook: receive and reply to a test message
- [ ] One Gemini product lookup via validated tool call (Zod)
- [ ] JazzCash sandbox: test transaction or integration check
- [ ] Freeze Prisma schema v1 and acceptance-test outline
- [ ] Choose hosting plans, set monthly spending ceiling, request limits
**[FE]**
- [ ] Sign-in page working on deployed build
**Exit (MS2):** all five integration checks pass.

---

## 4. Modules (build order)

### Module 2 — Auth, roles, staff and owner access — Week 4 (29 Dec 2026 – 04 Jan 2027)
**[BE]**
- [ ] Auth.js + Prisma: register, login, email verification (Resend/Mailpit)
- [ ] Roles: customer, sales staff, owner; permission guard used by every service
- [ ] Row/record access checks (customer sees only own data); audit events
- [ ] Verified WhatsApp account-link model (code flow), revocation
**[FE]**
- [ ] Register, login, profile, delivery details pages
- [ ] Role-based dashboard shell (customer / staff / owner nav)
**Done when:** role and record-access tests (start of the 40-test set) pass.

### Module 3 — Product and inventory records — Weeks 5–6 (05 Jan – 18 Jan 2027)
**[BE]**
- [ ] ProductVariant (SKU, brand, model, specs, price, purchase cost, threshold)
- [ ] Stock ledger: opening, receipt, reservation, sale, approved adjustment, inspected return
- [ ] Available = on-hand − active reservations; price/cost history (snapshots)
- [ ] CSV import: validation, duplicate SKU check, preview, commit, reconciliation report
- [ ] Low-stock and slow-mover queries; alias list table for product names
**[FE]**
- [ ] Admin: product/variant CRUD, image upload, stock receipt and adjustment forms
- [ ] CSV import screen with error and accepted-row preview
- [ ] Low-stock alert list
**Done when:** import and ledger unit tests pass; mock and real data kept separate.

### Module 1 — Customer web application — Weeks 7–8 (19 Jan – 01 Feb 2027)
**[FE]**
- [ ] Product list, search, category/brand filters, comparison, product detail
- [ ] Store info page (timings, location, delivery, return policy)
- [ ] Cart and checkout summary (model, qty, price, discount, delivery, total)
- [ ] Order history, tracking page, invoice/receipt view
- [ ] Mobile responsive; RTL for Urdu/Punjabi
**[BE]**
- [ ] Catalog/search APIs (route handlers), cart API, store policy API
- [ ] Invoice generation (PDF or HTML)
**Done when:** a customer can browse and reach checkout summary on phone and desktop.

### Module 4 — Shared multilingual conversation service — Weeks 9–11 (02 Feb – 22 Feb 2027)
**[BE]**
- [ ] `ConversationService.handleMessage(user, text, channel)`
- [ ] Gemini provider adapter + tool definitions: product search, availability, order preparation, authorized report
- [ ] Zod validation + permission check before every tool; no raw SQL, no DB credentials to the model
- [ ] Alias resolution for English, Urdu, Roman Urdu, Punjabi (Shahmukhi), Roman Punjabi
- [ ] Clarification and staff-handoff rules; timeouts and fallback
- [ ] Store model name and prompt version per message
- [ ] Conversation and Message persistence; staff takeover flag
**[FE]**
- [ ] Embedded chat widget (RTL, language-aware)
- [ ] Staff inbox with takeover and return to bot
**Done when:** ambiguous product → asks; unknown data → never invented; early language test set runs.

### Module 5 — WhatsApp integration and history — Weeks 12–13 (23 Feb – 08 Mar 2027)
**[BE]**
- [ ] Webhook verification (signature) and message-ID dedupe
- [ ] Normalize inbound → ConversationService; outbound sender
- [ ] Jobs table + worker: retries, delivery-status updates
- [ ] Account linking verification; merge web/WhatsApp history only after link
- [ ] Notification templates (order, installment) within WhatsApp rules
- [ ] Retention and deletion process
**[FE]**
- [ ] Link-WhatsApp page (code entry); conversation history view
- [ ] Admin retention settings
**Done when (MS3-equivalent):** catalog admin, web chat and WhatsApp adapter demoed with saved history.

### Module 6 — Orders and payments — Weeks 14–16 (09 Mar – 29 Mar 2027)
**[BE]**
- [ ] Order creation after explicit confirmation: recheck price/stock, reserve in one DB transaction, unique order number
- [ ] Lifecycle: pending, confirmed, processing, dispatched, delivered, cancelled, returned
- [ ] Reservation expiry job; cancellation; return with staff inspection
- [ ] COD flow
- [ ] JazzCash adapter: hosted checkout URL, callback verification (amount, currency, reference), idempotent on event ID
- [ ] Refunds and partial refunds linked to original sale
- [ ] Late-payment handling (stock recheck, staff resolution)
- [ ] Order from WhatsApp uses the same service as web checkout
**[FE]**
- [ ] Checkout payment-method step, payment result pages
- [ ] Order tracking with return/cancel request
- [ ] Staff order queue: fulfillment updates, tracking reference, return inspection, refund screen
**Done when:** replayed callbacks post one payment; last-unit race gives one winner.

### Module 7 — Installments and reminders — Weeks 17–18 (30 Mar – 12 Apr 2027)
**[BE]**
- [ ] Plan configuration (total, deposit, count, due dates)
- [ ] Application, staff approve/reject, private document storage with role access
- [ ] Schedule generation (deposit + installments = total, rounding in last)
- [ ] Collections, partial payments allocation, outstanding and overdue aging
- [ ] **Automated reminders** (WhatsApp + email) via worker; receipts; audit trail
- [ ] Bot explains plan terms and application status
**[FE]**
- [ ] Customer: view plans, apply, upload documents, see schedule
- [ ] Staff: application review, record collection
- [ ] Owner: plan setup screen, overdue list
**Done when:** installment paid across two months does not double-count the sale.

### Module 8 — Business analytics — Weeks 19–20 (13 Apr – 26 Apr 2027)
**[BE]**
- [ ] Expense CRUD
- [ ] Report queries / SQL views: sales and orders; COGS, gross and net profit; stock; payments and installments; customers and channels
- [ ] Rules: sale on delivery/collection; moving weighted average; Asia/Karachi boundaries
- [ ] Same queries used by dashboard and owner WhatsApp chat (verified session required)
- [ ] CSV export
**[FE]**
- [ ] Owner dashboard: filters (period, product, category, brand, payment, channel), Recharts charts, drill-down tables, export
- [ ] Report period and last-updated labels
**Done when:** totals match reference workbook on test datasets.

---

## 5. Closing stages

### P1.11 Integration and real-data import — Week 21 (27 Apr – 03 May 2027)
- [ ] **[BE]** End-to-end flows on both channels; import real Shahmeer data, reconciliation report; permissions review
- [ ] **[FE]** Fix UX gaps found while running full flows
**Exit (MS5):** complete text workflows work on web and WhatsApp.

### P1.12 Acceptance and evaluation — Week 22 (04 May – 10 May 2027)
- [ ] Language tests (5 forms × 50 unseen), 100 product/store checks, 30 order/payment scenarios, 30 replay + 10 race tests, 20 analytics datasets, 40 access tests
- [ ] Performance (100 requests/channel, ≤10 concurrent), usability (8 of 10 testers), backup restore demo
- [ ] Evidence sheets saved in `docs/evidence/`
**Exit (MS6):** findings recorded.

### P1.13 Fix, freeze, handover — Week 23 (11 May – 17 May 2027)
- [ ] Fix critical defects, rerun affected tests, **freeze build (no new features)**
- [ ] Handover pack: source, migrations, mock data, setup guide, `.env.example`, test results, final report, customer and owner guides, live demo

### Week 24 — Defence preparation (18 May – 24 May 2027)
Essential rework and rehearsal only.

---

## 6. Phase II — Optional voice (only if all above is done early)
Scope: WhatsApp voice note → speech-to-text → same confirmation flow, text replies only. Start only after Integration (Week 21) passes **and** evaluation is not at risk. Target ≥80% task completion per language on 20 consented recordings. First item to drop if you fall behind.

## 7. Phase III — Future (excluded)
Multi-branch, native apps, automated credit scoring, FBR tax filing, multi-courier, extra gateways, voice output, telephony, model training.

## 8. Backend vs frontend split (quick view)
| Module | Backend focus | Frontend focus |
|---|---|---|
| 2 Auth/roles | Auth.js, guards, audit | Login, profile, role shells |
| 3 Inventory | Ledger, import, snapshots | Admin CRUD, import preview |
| 1 Web app | Catalog/search/cart APIs | Storefront, checkout, history |
| 4 Conversation | LLM adapter, tools, aliases | Chat widget, staff inbox |
| 5 WhatsApp | Webhook, jobs, linking | Link page, history |
| 6 Orders/payments | Transactions, callbacks, refunds | Checkout, staff queue |
| 7 Installments | Schedule, collections, reminders | Apply, review, overdue |
| 8 Analytics | Queries/views, export | Dashboard and charts |
Rough split: **~65% backend, ~35% frontend.**

## 9. Cut list (if you fall behind, drop from the top)
1. Phase II voice
2. Customer and channel reports (F-64), retention settings UI
3. Late-payment staff-resolution screen (keep logic, simple UI)
4. Product image upload (use URLs)
5. Invoice PDF (HTML receipt only)
6. Never cut: orders, stock reservation, payments verification, role access, core reports, installments

## 10. Phase I completion gate
- All Must requirements in SRS verified; Should verified or logged as deferred
- Acceptance targets (BRD Sec. 4) measured on the frozen build
- Handover pack delivered; demo accepted by supervisor

## 11. Risks (solo-specific)
| Risk | Mitigation |
|---|---|
| Single person is a single point of failure; critical path is every module | Weekly demo, small commits, keep `status.md` and `progress.md` current |
| WhatsApp/JazzCash onboarding delay | Apply Weeks 1–2; build against recorded webhook events |
| AI wrong or invented answer | Tools only, Zod validation, clarify or hand off |
| Schedule slip | Use the cut list early, not late |
| Auth/provider decision unresolved | Decide by Week 3 |

## 12. Open items
| # | Item | Needed by |
|---|---|---|
| 1 | Confirm Auth.js (replacing Supabase Auth) | Week 3 |
| 2 | Weekly hours available (needs ~38–40) or revised end date | Week 1 |
| 3 | Reporting rules, installment eligibility from store | Week 2 |
| 4 | Hosting provider and spending ceiling | Week 3 |
| 5 | Fix documentation: store name, Supabase → Prisma/PostgreSQL, reminders in Phase I | Week 2 |
