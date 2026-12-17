# phases.md — Project Phases (Solo Developer, 15–20 h/week)
## SmartElectro Assistant for Shahmeer Electronics

Client: **Shahmeer Electronics**, Phero Mor, Bhagtanwala, Sargodha (Owner/Manager: Mr. Tayyab Shamsher). Supervisor: Mr. Adeel Shahzad.
Developer: **one person** (backend + frontend). Week 1 starts **Tue 08 Dec 2026**; Week n = 08 Dec 2026 + 7×(n−1) days.
Companion files: `AGENTS.md`, `rules.md`, `status.md`, `progress.md`, `docs/` (BRD, PRD, SRS, architecture, database, ai-tools, testing, decisions, glossary, setup).
Stage and task IDs here are the same as in `progress.md` (e.g. `P1.1`, `M4`, `M4-T02`).

> **Note (Roman Urdu):** Ab plan 15–20 ghante/hafta ke hisab se hai. Poora scope 24 hafton mein mumkin nahi, isliye har stage ka **lean scope** likha hai (kya banega, kya baad mein). Isay supervisor se approve karwana zaroori hai.

---

## 1. Overview
| Product phase | Scope | Weeks | Dates |
|---|---|---|---|
| **Phase I** Core Conversational Commerce and Store Operations | Lean version of every required module, including automated reminders | Weeks 1–23 | 08 Dec 2026 – 17 May 2027 |
| **Phase II** Optional Voice Understanding | **Dropped** unless Phase I is complete early | — | — |
| **Phase III** Multi-branch and Enterprise Expansion | Future, excluded | after handover | — |
| Defence preparation | Rehearsal, essential fixes | Week 24 | 18 May – 24 May 2027 |

## 2. Planning assumptions and decisions
| Item | Value |
|---|---|
| Capacity | 15–20 h/week → about **360–480 h** in 24 weeks (midpoint ~420 h) |
| Documented effort | About 900 h for the full scope (documentation Activity-Based Costing) |
| Consequence | Full scope does **not** fit. This plan keeps every core module but in **lean form** (Section 4 and 9). Deferred items are marked ❌ in `progress.md` with a reason. |
| Approval needed | Supervisor must approve the lean scope and the removal of Phase II (record in `status.md` Deviations) |
| Auth | **Auth.js + Prisma adapter**; credentials + email verification (decided 2026-12-09, ADR-010) |
| Database | PostgreSQL on **Supabase as a database host only** (no Supabase Auth or JS client) |
| ORM | **Prisma 7** (driver adapter; URLs in `prisma.config.ts`), see `rules.md` A |
| Email | Mailpit (local/offline), Resend (production) behind one wrapper |
| Jobs | PostgreSQL `Job` table + worker (`FOR UPDATE SKIP LOCKED`) |
| Integrations | Meta WhatsApp Cloud API, JazzCash (sandbox first), Gemini API |
| Weekly rhythm | See Section 8 |

## 3. Stage map
| Stage | Name | Weeks | Dates | Budget (h at 15–20/wk) | Tasks | Milestone |
|---|---|---|---|---|---|---|
| P1.1 | Setup and requirements | Weeks 1–2 | 08 Dec – 21 Dec 2026 | 30–40 | 10 | MS1 |
| P1.2 | Architecture and integration checks | Week 3 | 22 Dec – 28 Dec 2026 | 15–20 | 7 | MS2 |
| M2 | Auth, roles, staff and owner access | Week 4 | 29 Dec 2026 – 04 Jan 2027 | 15–20 | 6 | — |
| M3 | Product and inventory records | Weeks 5–6 | 05 Jan – 18 Jan 2027 | 30–40 | 8 | — |
| M1 | Customer web application | Weeks 7–8 | 19 Jan – 01 Feb 2027 | 30–40 | 7 | — |
| M4 | Shared multilingual conversation service | Weeks 9–11 | 02 Feb – 22 Feb 2027 | 45–60 | 9 | — |
| M5 | WhatsApp integration and history | Weeks 12–13 | 23 Feb – 08 Mar 2027 | 30–40 | 8 | MS3 |
| M6 | Orders and payments | Weeks 14–16 | 09 Mar – 29 Mar 2027 | 45–60 | 11 | — |
| M7 | Installments and reminders | Weeks 17–18 | 30 Mar – 12 Apr 2027 | 30–40 | 9 | — |
| M8 | Business analytics | Weeks 19–20 | 13 Apr – 26 Apr 2027 | 30–40 | 7 | MS4 |
| P1.11 | Integration and real-data import | Week 21 | 27 Apr – 03 May 2027 | 15–20 | 2 | MS5 |
| P1.12 | Acceptance and evaluation | Week 22 | 04 May – 10 May 2027 | 15–20 | 3 | MS6 |
| P1.13 | Fix, freeze, handover | Week 23 | 11 May – 17 May 2027 | 15–20 | 2 | MS7, MS8 |
| P1.14 | Defence preparation | Week 24 | 18 May – 24 May 2027 | 15–20 | 2 | MS9 |

Milestones: **MS1** (W2) scope/rules agreed, mock data and import fields defined, accounts requested · **MS2** (W3) five integration checks · **MS3** (W13) catalog admin, web chat, WhatsApp adapter with saved history · **MS4** (W20) orders, payments, installments, analytics match reference records · **MS5** (W21) complete text workflows + import · **MS6** (W22) evaluation findings recorded · **MS7** (W23) build frozen · **MS8** (W23) handover pack + demo · **MS9** (W24) defence rehearsed.
Phase I overall % uses the stage weights in `AGENTS.md` 6.8.

```mermaid
gantt
  dateFormat  YYYY-MM-DD
  title Stages (Week 1 = 2026-12-08)
  P1.1 Setup and requirements :P1_1, 2026-12-08, 14d
  P1.2 Architecture and integration :P1_2, 2026-12-22, 7d
  M2 Auth, roles, staff and owner :M2, 2026-12-29, 7d
  M3 Product and inventory record :M3, 2027-01-05, 14d
  M1 Customer web application :M1, 2027-01-19, 14d
  M4 Shared multilingual conversa :M4, 2027-02-02, 21d
  M5 WhatsApp integration and his :M5, 2027-02-23, 14d
  M6 Orders and payments :M6, 2027-03-09, 21d
  M7 Installments and reminders :M7, 2027-03-30, 14d
  M8 Business analytics :M8, 2027-04-13, 14d
  P1.11 Integration and real-data im :P1_11, 2027-04-27, 7d
  P1.12 Acceptance and evaluation :P1_12, 2027-05-04, 7d
  P1.13 Fix, freeze, handover :P1_13, 2027-05-11, 7d
  P1.14 Defence preparation :P1_14, 2027-05-18, 7d
```

---

## 4. Stage details
Each stage lists: goal, **lean scope (in)**, **deferred (out)**, tasks (IDs as in `progress.md`) and the exit test. Before coding a stage, expand its tasks into subtasks (`AGENTS.md` 6.3).

### P1.1 — Setup and requirements
**Weeks 1–2 (08 Dec – 21 Dec 2026)** · Budget 30–40 h · Milestone: MS1

**In (lean scope):** Env, Supabase connection, migration applied, money/time helpers with tests, email wrapper, lean seed (≥200 variants, ≥1,000 sale lines, expenses, installments, policies, aliases), store meeting, WhatsApp/JazzCash/Gemini access requests.

**Deferred / out:** Reference workbook (P1.1-T07) moves to the start of M8; Docker Compose runs **Mailpit only** (database is on Supabase).

**Tasks:**
- `P1.1-T01` **[BE]** Create repo, Git, `.env.example`, `.gitignore` (no secrets)
- `P1.1-T02` **[BE]** `docker-compose.yml`: PostgreSQL + Mailpit (UI :8025, SMTP :1025)
- `P1.1-T03` **[BE]** Prisma init; first schema draft from the Domain Model (User, ProductVariant, InventoryMovement, Reservation, Order, OrderItem, Payment, Refund, InstallmentPlan, InstallmentSchedule, Expense, Conversation, Message, Job, AuditEvent, StorePolicy)
- `P1.1-T04` **[BE]** Money as `Decimal`; UTC timestamps; Asia/Karachi helpers
- `P1.1-T05` **[BE]** Email wrapper `src/lib/email`: Mailpit (SMTP) in dev, Resend in prod
- `P1.1-T06` **[BE]** Seed script: ≥200 variants, ≥1,000 mock sales lines, expenses, installment records
- `P1.1-T07` **[BE]** Reference workbook (Excel) for report totals
- `P1.1-T08` **[FE]** Next.js app, Tailwind, base layout, RTL-ready CSS
- `P1.1-T09` **[REQ]** Meet Mr. Tayyab Shamsher: confirm reporting rules, installment plans/eligibility, CSV fields, delivery rules
- `P1.1-T10` **[REQ]** Apply for WhatsApp Business and JazzCash sandbox access

**Exit / done when:** Mailpit receives a test email; `npm run db:seed` prints the expected counts; `npm run test` green; MS1 criteria met.

**Implementation status (2026-12-17):** Supabase, Prisma 7, Auth.js credentials, live seeded mock data, core API routes and shadcn operational pages exist. `.env.example`, Mailpit Compose setup, repository seed script, money/time helpers, tests and store-meeting evidence remain open. The empty duplicate `app/Home/page.tsx` route was removed.

### P1.2 — Architecture and integration checks
**Week 3 (22 Dec – 28 Dec 2026)** · Budget 15–20 h · Milestone: MS2

**In (lean scope):** Five integration checks, one thin slice each: deployed build + DB query, WhatsApp echo, one Gemini tool call, one JazzCash sandbox/recorded callback, schema v1 + test outline + spending ceiling.

**Deferred / out:** Deep error handling, retries and UI polish (done in modules).

**Tasks:**
- `P1.2-T01` **[BE]** Deploy Next.js build, run a Prisma query on hosted PostgreSQL
- `P1.2-T02` **[BE]** WhatsApp webhook: receive and reply to a test message
- `P1.2-T03` **[BE]** One Gemini product lookup via validated tool call (Zod)
- `P1.2-T04` **[BE]** JazzCash sandbox: test transaction or integration check
- `P1.2-T05` **[BE]** Freeze Prisma schema v1 and acceptance-test outline
- `P1.2-T06` **[BE]** Choose hosting plans, set monthly spending ceiling, request limits
- `P1.2-T07` **[FE]** Sign-in page working on deployed build

**Exit / done when:** Each check has evidence in `docs/evidence/`; ADR-010/011/012/013 closed.

### M2 — Auth, roles, staff and owner access
**Week 4 (29 Dec 2026 – 04 Jan 2027)** · Budget 15–20 h · Milestone: —

**In (lean scope):** Auth.js (credentials) with Prisma adapter, email verification via Resend/Mailpit, roles, one permission guard used by every service, record-ownership checks, audit events, minimal register/login/profile pages, role-based nav shell.

**Deferred / out:** WhatsApp link **verification flow UI** may be a simple code page; social login, password-reset polish, 2FA.

**Tasks:**
- `M2-T01` **[BE]** Auth.js + Prisma: register, login, email verification (Resend/Mailpit)
- `M2-T02` **[BE]** Roles: customer, sales staff, owner; permission guard used by every service
- `M2-T03` **[BE]** Row/record access checks (customer sees only own data); audit events
- `M2-T04` **[BE]** Verified WhatsApp account-link model (code flow), revocation
- `M2-T05` **[FE]** Register, login, profile, delivery details pages
- `M2-T06` **[FE]** Role-based dashboard shell (customer / staff / owner nav)

**Exit / done when:** Role/record-access tests pass (first part of the 40-test set); unverified email cannot sign in.

### M3 — Product and inventory records
**Weeks 5–6 (05 Jan – 18 Jan 2027)** · Budget 30–40 h · Milestone: —

**In (lean scope):** Variant CRUD, stock ledger, availability, price/cost snapshots, CSV import with preview and reconciliation, low-stock list, seeded aliases.

**Deferred / out:** Image upload (use image URLs), slow-mover report, alias admin UI (aliases edited in DB/seed), advanced filters in admin.

**Tasks:**
- `M3-T01` **[BE]** ProductVariant (SKU, brand, model, specs, price, purchase cost, threshold)
- `M3-T02` **[BE]** Stock ledger: opening, receipt, reservation, sale, approved adjustment, inspected return
- `M3-T03` **[BE]** Available = on-hand − active reservations; price/cost history (snapshots)
- `M3-T04` **[BE]** CSV import: validation, duplicate SKU check, preview, commit, reconciliation report
- `M3-T05` **[BE]** Low-stock and slow-mover queries; alias list table for product names
- `M3-T06` **[FE]** Admin: product/variant CRUD, image upload, stock receipt and adjustment forms
- `M3-T07` **[FE]** CSV import screen with error and accepted-row preview
- `M3-T08` **[FE]** Low-stock alert list

**Exit / done when:** Ledger and import unit tests pass; snapshot unchanged by later price edit; mock and real data separated.

### M1 — Customer web application
**Weeks 7–8 (19 Jan – 01 Feb 2027)** · Budget 30–40 h · Milestone: —

**In (lean scope):** Product list/search/filter/detail, store info page, cart, checkout summary, order history and tracking, responsive + RTL basics, catalog/cart/policy APIs, HTML receipt.

**Deferred / out:** Comparison page (the chatbot handles comparison), PDF invoice (HTML receipt only), wishlist, reviews.

**Tasks:**
- `M1-T01` **[FE]** Product list, search, category/brand filters, comparison, product detail
- `M1-T02` **[FE]** Store info page (timings, location, delivery, return policy)
- `M1-T03` **[FE]** Cart and checkout summary (model, qty, price, discount, delivery, total)
- `M1-T04` **[FE]** Order history, tracking page, invoice/receipt view
- `M1-T05` **[FE]** Mobile responsive; RTL for Urdu/Punjabi
- `M1-T06` **[BE]** Catalog/search APIs (route handlers), cart API, store policy API
- `M1-T07` **[BE]** Invoice generation (PDF or HTML)

**Exit / done when:** Customer can browse and reach checkout summary on phone and desktop (Playwright).

### M4 — Shared multilingual conversation service
**Weeks 9–11 (02 Feb – 22 Feb 2027)** · Budget 45–60 h · Milestone: —

**In (lean scope):** `ConversationService`, Gemini adapter, tools: search, details, availability, store info, prepare/confirm order, order status, handoff; Zod + permission check per tool; alias resolution; clarification and fallback; persistence with model/prompt version; embedded chat widget; minimal staff inbox with takeover.

**Deferred / out:** `compare_products` tool, advanced multi-turn memory, prompt A/B tuning beyond the baseline language set.

**Tasks:**
- `M4-T01` **[BE]** `ConversationService.handleMessage(user, text, channel)`
- `M4-T02` **[BE]** Gemini provider adapter + tool definitions: product search, availability, order preparation, authorized report
- `M4-T03` **[BE]** Zod validation + permission check before every tool; no raw SQL, no DB credentials to the model
- `M4-T04` **[BE]** Alias resolution for English, Urdu, Roman Urdu, Punjabi (Shahmukhi), Roman Punjabi
- `M4-T05` **[BE]** Clarification and staff-handoff rules; timeouts and fallback
- `M4-T06` **[BE]** Store model name and prompt version per message
- `M4-T07` **[BE]** Conversation and Message persistence; staff takeover flag
- `M4-T08` **[FE]** Embedded chat widget (RTL, language-aware)
- `M4-T09` **[FE]** Staff inbox with takeover and return to bot

**Exit / done when:** Ambiguous product → asks; unknown data never invented; invalid tool args rejected; early language set runs.

### M5 — WhatsApp integration and history
**Weeks 12–13 (23 Feb – 08 Mar 2027)** · Budget 30–40 h · Milestone: MS3

**In (lean scope):** Webhook verify + signature + dedupe, inbound → service, outbound sender, job worker with retries and delivery status, account linking and history merge, notification templates (order, installment).

**Deferred / out:** Retention settings UI (retention is a documented config value + deletion script), rich media messages.

**Tasks:**
- `M5-T01` **[BE]** Webhook verification (signature) and message-ID dedupe
- `M5-T02` **[BE]** Normalize inbound → ConversationService; outbound sender
- `M5-T03` **[BE]** Jobs table + worker: retries, delivery-status updates
- `M5-T04` **[BE]** Account linking verification; merge web/WhatsApp history only after link
- `M5-T05` **[BE]** Notification templates (order, installment) within WhatsApp rules
- `M5-T06` **[BE]** Retention and deletion process
- `M5-T07` **[FE]** Link-WhatsApp page (code entry); conversation history view
- `M5-T08` **[FE]** Admin retention settings

**Exit / done when:** Web chat and WhatsApp both demoed with saved history; duplicate message ignored; link/revoke works.

### M6 — Orders and payments
**Weeks 14–16 (09 Mar – 29 Mar 2027)** · Budget 45–60 h · Milestone: —

**In (lean scope):** Order confirmation transaction with reservation, lifecycle, reservation expiry job, COD, JazzCash hosted checkout with verified idempotent callbacks, cancellation, returns with inspection, refunds (full/partial), WhatsApp order via same service, checkout/tracking/staff queue UI.

**Deferred / out:** Late-payment staff-resolution **screen** (keep the logic and a simple flag), multiple gateways, courier integration.

**Tasks:**
- `M6-T01` **[BE]** Order creation after explicit confirmation: recheck price/stock, reserve in one DB transaction, unique order number
- `M6-T02` **[BE]** Lifecycle: pending, confirmed, processing, dispatched, delivered, cancelled, returned
- `M6-T03` **[BE]** Reservation expiry job; cancellation; return with staff inspection
- `M6-T04` **[BE]** COD flow
- `M6-T05` **[BE]** JazzCash adapter: hosted checkout URL, callback verification (amount, currency, reference), idempotent on event ID
- `M6-T06` **[BE]** Refunds and partial refunds linked to original sale
- `M6-T07` **[BE]** Late-payment handling (stock recheck, staff resolution)
- `M6-T08` **[BE]** Order from WhatsApp uses the same service as web checkout
- `M6-T09` **[FE]** Checkout payment-method step, payment result pages
- `M6-T10` **[FE]** Order tracking with return/cancel request
- `M6-T11` **[FE]** Staff order queue: fulfillment updates, tracking reference, return inspection, refund screen

**Exit / done when:** Replayed callbacks post one payment; last-unit race gives one winner; refund linked to sale.

### M7 — Installments and reminders
**Weeks 17–18 (30 Mar – 12 Apr 2027)** · Budget 30–40 h · Milestone: —

**In (lean scope):** Plan templates (seeded), application, staff approve/reject, schedule generation, collections and partial payments, overdue aging, **automated reminders** (WhatsApp + email) via worker, bot explains plan and status, customer/staff screens.

**Deferred / out:** Owner plan-setup **screen** (templates edited via simple admin form or seed), document upload beyond a simple private file/URL, receipts as HTML.

**Tasks:**
- `M7-T01` **[BE]** Plan configuration (total, deposit, count, due dates)
- `M7-T02` **[BE]** Application, staff approve/reject, private document storage with role access
- `M7-T03` **[BE]** Schedule generation (deposit + installments = total, rounding in last)
- `M7-T04` **[BE]** Collections, partial payments allocation, outstanding and overdue aging
- `M7-T05` **[BE]** **Automated reminders** (WhatsApp + email) via worker; receipts; audit trail
- `M7-T06` **[BE]** Bot explains plan terms and application status
- `M7-T07` **[FE]** Customer: view plans, apply, upload documents, see schedule
- `M7-T08` **[FE]** Staff: application review, record collection
- `M7-T09` **[FE]** Owner: plan setup screen, overdue list

**Exit / done when:** Installment paid across two months does not double-count the sale; reminder sent once.

### M8 — Business analytics
**Weeks 19–20 (13 Apr – 26 Apr 2027)** · Budget 30–40 h · Milestone: MS4

**In (lean scope):** Reference workbook (moved from P1.1-T07), expense CRUD, six core reports (sales/orders, profit, stock, payments/installments, overdue aging, channels basic), same queries for dashboard and owner chat, Recharts, CSV export, period + last-updated labels.

**Deferred / out:** Customer/channel deep report (F-64), custom report builder, scheduled report emails.

**Tasks:**
- `M8-T01` **[BE]** Expense CRUD
- `M8-T02` **[BE]** Report queries / SQL views: sales and orders; COGS, gross and net profit; stock; payments and installments; customers and channels
- `M8-T03` **[BE]** Rules: sale on delivery/collection; moving weighted average; Asia/Karachi boundaries
- `M8-T04` **[BE]** Same queries used by dashboard and owner WhatsApp chat (verified session required)
- `M8-T05` **[BE]** CSV export
- `M8-T06` **[FE]** Owner dashboard: filters (period, product, category, brand, payment, channel), Recharts charts, drill-down tables, export
- `M8-T07` **[FE]** Report period and last-updated labels

**Exit / done when:** Totals equal the reference workbook on the test datasets.

### P1.11 — Integration and real-data import
**Week 21 (27 Apr – 03 May 2027)** · Budget 15–20 h · Milestone: MS5

**In (lean scope):** End-to-end flows on both channels, real data import and reconciliation, permission review, UX fixes found.

**Deferred / out:** New features.

**Tasks:**
- `P1.11-T01` **[BE]** End-to-end flows on both channels; import real Shahmeer data, reconciliation report; permissions review
- `P1.11-T02` **[FE]** Fix UX gaps found while running full flows

**Exit / done when:** MS5 criteria met.

### P1.12 — Acceptance and evaluation
**Week 22 (04 May – 10 May 2027)** · Budget 15–20 h · Milestone: MS6

**In (lean scope):** Run the acceptance targets as defined in `docs/testing.md`; file evidence sheets.

**Deferred / out:** Optional voice evaluation (Phase II dropped).

**Tasks:**
- `P1.12-T01` **[BE]** Language tests (5 forms × 50 unseen), 100 product/store checks, 30 order/payment scenarios, 30 replay + 10 race tests, 20 analytics datasets, 40 access tests
- `P1.12-T02` **[BE]** Performance (100 requests/channel, ≤10 concurrent), usability (8 of 10 testers), backup restore demo
- `P1.12-T03` **[BE]** Evidence sheets saved in `docs/evidence/`

**Exit / done when:** Every target measured; findings in `progress.md` Acceptance table.

### P1.13 — Fix, freeze, handover
**Week 23 (11 May – 17 May 2027)** · Budget 15–20 h · Milestone: MS7, MS8

**In (lean scope):** Fix critical defects only, freeze build, handover pack.

**Deferred / out:** Non-critical defects (logged as known issues).

**Tasks:**
- `P1.13-T01` **[BE]** Fix critical defects, rerun affected tests, **freeze build (no new features)**
- `P1.13-T02` **[BE]** Handover pack: source, migrations, mock data, setup guide, `.env.example`, test results, final report, customer and owner guides, live demo

**Exit / done when:** Build frozen; handover pack complete; demo accepted.

### P1.14 — Defence preparation
**Week 24 (18 May – 24 May 2027)** · Budget 15–20 h · Milestone: MS9

**In (lean scope):** Defence rehearsal and essential rework.

**Deferred / out:** Everything else.

**Tasks:**
- `P1.14-T01` **[REQ]** Rehearse defence and demo script
- `P1.14-T02` **[REQ]** Essential rework only (no new features)

**Exit / done when:** Defence rehearsed.

---

## 5. Phase II — Optional voice (dropped)
Voice notes → speech-to-text → same confirmation flow. Not planned. Start only if **all** Phase I stages are ✅ before Week 22, the supervisor agrees, and it will not touch P1.12. Target if ever done: ≥80% task completion on 20 consented recordings per language.

## 6. Phase III — Future (excluded)
Multi-branch, native apps, automated credit scoring, FBR tax filing, multi-courier, extra payment gateways, voice output, telephony, model training. Design choices (adapter interfaces, separate environments, `dataSource`) must not block these.

## 7. Backend vs frontend split
| Stage | Backend focus | Frontend focus |
|---|---|---|
| M2 | Auth.js, guards, audit | Login/register/profile, role shells |
| M3 | Ledger, import, snapshots | Admin CRUD, import preview |
| M1 | Catalog/search/cart APIs | Storefront, checkout, history |
| M4 | LLM adapter, tools, aliases | Chat widget, staff inbox |
| M5 | Webhook, jobs, linking | Link page, history |
| M6 | Transactions, callbacks, refunds | Checkout, staff queue |
| M7 | Schedule, collections, reminders | Apply, review, overdue |
| M8 | Report queries, export | Dashboard and charts |
Rough split: about 65% backend, 35% frontend.

## 8. Weekly rhythm (15–20 h)
| Session | Hours | Use |
|---|---|---|
| Mon | 3–4 | Read `status.md`; pick next subtask; plan the week |
| Tue–Thu | 3–4 each | Build one subtask at a time (BE first, then FE) |
| Fri | 3–4 | Tests, fixes, docs |
| Sun/Fri evening | 1 | Update `progress.md`/`status.md`, weekly log with hours, short demo to supervisor |
Log actual hours in the weekly log. If two consecutive weeks are below 15 h, apply the cut list (Section 9) at once.

## 9. Cut list and lean-scope deferrals
Drop from the top. Never cut: orders and stock reservation, payment verification, role access, core reports, installments (lean forms stay).
1. Phase II voice (already dropped)
2. Customer/channel deep report (F-64), report scheduling
3. Retention settings UI (keep config + deletion script)
4. Late-payment staff-resolution screen (keep logic + flag)
5. Product comparison page and `compare_products` tool
6. Image upload (use URLs); alias admin UI; slow-mover report
7. PDF invoice (HTML receipt only); owner plan-setup screen (seeded templates)
8. Extra language tuning rounds beyond the baseline set
**Progress.md changes to apply for deferred items:** mark the affected tasks/subtasks ❌ with the reason "lean scope (phases.md Sec. 9)"; move `P1.1-T07` (reference workbook) under M8 and change `P1.1-T02` wording to "Mailpit only (database on Supabase)".

## 10. Phase I completion gate and handover pack
**Gate (Phase I done):**
- All Must requirements in the SRS that remain in scope are verified; deferred ones are listed with reason.
- Acceptance targets (`progress.md`) measured on the frozen build, evidence in `docs/evidence/`.
- Handover pack delivered and demo accepted by the supervisor.
**Handover pack:** source code; Prisma migrations and `prisma.config.ts`; mock-data seed; real-data import instructions; `.env.example` (no secrets); `docs/setup.md`; test results; final report; customer and owner guides; known-issues list; backup and restore note.

## 11. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Capacity (15–20 h/wk) vs 900 h scope | Schedule | Lean scope, cut list, supervisor approval, protect critical path |
| Single developer | Any slip delays everything | Weekly demo, small commits, current tracking files |
| WhatsApp / JazzCash onboarding delay | M5, M6 | Apply Week 1; build on recorded events/sandbox |
| Wrong or invented AI answers | Trust | Tools only, Zod, clarify/handoff, held-out tests |
| Prisma 7 / Auth.js integration surprises | M2 time | Spike in P1.2; keep adapters thin |
| Real store data late or messy | M3, P1.11 | Agree CSV format Week 2; mock stays demoable |
| API cost overrun | Budget | Spending ceiling and request limits (P1.2-T06) |

## 12. Open items
| # | Item | Needed by |
|---|---|---|
| 1 | Supervisor approval of lean scope and Week 23 handover | Week 2 |
| 2 | Store answers: reporting rules, installment eligibility, delivery rules | Week 2 |
| 3 | Hosting for app and worker (database is Supabase) | Week 3 |
| 4 | Monthly spending ceiling | Week 3 |
| 5 | Gemini model after multilingual benchmark | Week 3–9 |
| 6 | Confirm production email provider (stack says Resend; wrapper allows swapping) | Week 3 |
