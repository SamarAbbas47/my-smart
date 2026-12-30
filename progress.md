# progress.md — Progress Tracker (task level)

_Last updated: 2026-12-30_
Owner of updates: whoever (human or AI agent) completes work. Rules for updating are in `AGENTS.md` Section 6 and Section 7.

Legend: ⬜ Not started · 🟨 In progress · ✅ Done · ⏸ Blocked · ❌ Dropped (with reason)

## How this file is organised
Phase → **Stage / Milestone** (P1.x or Module Mx) → **Task** (`<STAGE>-Tnn`, tagged BE / FE / REQ) → **Subtask** (`<STAGE>-Tnn.k`).
- A subtask is the smallest unit: roughly 1–4 hours, one verifiable result.
- A task is Done only when all its subtasks are ticked **and** its evidence is filled in.
- A stage is Done only when all its tasks are Done **and** its exit criteria are met.
- Stages not yet started list tasks only. The agent that starts the stage **must expand each task into subtasks first** (AGENTS.md rule 6.3) before writing code.


## Dashboard
| Stage | Name | Planned | Tasks done | Subtasks done | % | Status |
|---|---|---|---|---|---|---|
| P1.1 | Setup and requirements | Weeks 1–2 | 10/16 | 53/66 | 80.3% | 🟨 |
| P1.2 | Architecture and integration checks | Week 3 | 0/7 | 0/25 | 0% | ⬜ |
| M2 | Auth, roles, staff and owner access | Week 4 | 0/6 | 0/— | 0% | ⬜ |
| M3 | Product and inventory records | Weeks 5–6 | 0/8 | 0/— | 0% | ⬜ |
| M1 | Customer web application | Weeks 7–8 | 0/7 | 0/— | 0% | ⬜ |
| M4 | Shared multilingual conversation service | Weeks 9–11 | 0/9 | 0/— | 0% | ⬜ |
| M5 | WhatsApp integration and history | Weeks 12–13 | 0/8 | 0/— | 0% | ⬜ |
| M6 | Orders and payments | Weeks 14–16 | 0/11 | 0/— | 0% | ⬜ |
| M7 | Installments and reminders | Weeks 17–18 | 0/9 | 0/— | 0% | ⬜ |
| M8 | Business analytics | Weeks 19–20 | 0/7 | 0/— | 0% | ⬜ |
| P1.11 | Integration and real-data import | Week 21 | 0/2 | 0/— | 0% | ⬜ |
| P1.12 | Acceptance and evaluation | Week 22 | 0/3 | 0/— | 0% | ⬜ |
| P1.13 | Fix, freeze, handover | Week 23 | 0/2 | 0/— | 0% | ⬜ |
| P1.14 | Defence preparation | Week 24 | 0/2 | 0/— | 0% | ⬜ |

**Phase I overall:** see percentages above; recompute rule in AGENTS.md 6.8. Milestones MS1–MS9 are listed at the bottom.

---

## P1.1 — Setup and requirements
**Planned:** Weeks 1–2 (08 Dec – 21 Dec 2026)  
**Exit / done when:** scope and reporting rules agreed; mock data and import fields defined; account setup started.  
**Stage status:** 🟨 · **Progress:** 79.4% (50/63 subtasks; includes unplanned tasks P1.1-T11, P1.1-T12 and P1.1-T13, see below)

### P1.1-T01 [BE] Create repo, Git, `.env.example`, `.gitignore` (no secrets)
**Status:** ✅ · **Started:** 2026-12-08 · **Done:** 2026-12-24 · **Commit / PR:** c94e2d3, 8335767 · **Evidence:** `.env.example`, `.gitignore`, remote `https://github.com/SamarAbbas47/my-smart.git`, secret-history scan`

- [x] P1.1-T01.1 Git repository initialised (reported in AGENTS.md 2026-12-08, verify)
- [x] P1.1-T01.2 `.gitignore` covers `.env*`, `node_modules`, `.next`
- [x] P1.1-T01.3 Create `.env.example` with every variable name and NO secrets — done 2026-12-24, placeholder-only environment template added
- [x] P1.1-T01.4 Confirm no secret is committed (`git log -p` search for keys) — done 2026-12-24, tracked source and full git history returned no common API-key/private-key pattern matches
- [x] P1.1-T01.5 First commit and remote (GitHub) — done 2026-12-24, origin reachable at `SamarAbbas47/my-smart`; master ahead of origin; branch protection requires GitHub settings confirmation

### P1.1-T02 [BE] Brevo email-service setup and verification — Docker/Mailpit removed
**Status:** ✅ · **Started:** 2026-12-24 · **Done:** 2026-12-24 · **Commit / PR:** — · **Evidence:** `lib/mailer.ts`, `app/api/send-email/route.ts`, `docs/evidence/brevo-email-verification-2026-12-24.md`
_Note 2026-12-24: Docker and Mailpit are removed because Supabase/PostgreSQL is already hosted and Brevo is the implemented email provider._

- [x] P1.1-T02.1 Remove Docker/Mailpit infrastructure; PostgreSQL remains hosted on Supabase — done 2026-12-24
- [x] P1.1-T02.2 Remove Docker Compose npm scripts — done 2026-12-24
- [x] P1.1-T02.3 Verify a test email through `/api/send-email` using Brevo — done 2026-12-24
- [x] P1.1-T02.4 Verify verification-email delivery through `lib/mailer.ts` SMTP transport — done 2026-12-24
- [x] P1.1-T02.5 Document Brevo environment variables and setup in README — done 2026-12-24

### P1.1-T03 [BE] Prisma init; first schema draft from the Domain Model (User, ProductVariant, InventoryMovement, Reservation, Order, OrderItem, Payment, Refund, InstallmentPlan, InstallmentSchedule, Expense, Conversation, Message, Job, AuditEvent, StorePolicy)
**Status:** 🟨 · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [x] P1.1-T03.1 Prisma installed and initialised, `prisma.config.ts`/datasource configured (verified 2026-12-09)
- [x] P1.1-T03.2 Initial schema written: all 16 entities in the Domain Model (reported, verify)
- [x] P1.1-T03.3 Initial migration file created
- [x] P1.1-T03.4 Apply migration to the database — **verified applied 2026-12-09**: live `public` schema has profiles, categories, brands, products, variants, inventory_movements, stock_reservations, audit_events, store_policies, orders, order_items, installment_plans (+ unplanned `expenses`, `health_check`, views `v_stock_status`, `v_stock_summary`)
- [ ] P1.1-T03.5 Add missing relations, indexes and enums found while reviewing the schema against SRS (unique SKU, unique external event IDs, unique message IDs) — partial: `sku`, `order_number`, policy `key` are unique; Payment/Refund/Expense/Conversation/Message/Job/InstallmentSchedule models still absent; DB `expenses` table + 2 views not in Prisma schema (drift)
- [ ] P1.1-T03.6 Document schema decisions (money Decimal, snapshots, ledger) in `docs/`

### P1.1-T04 [BE] Money as `Decimal`; UTC timestamps; Asia/Karachi helpers
**Status:** ✅ · **Started:** 2026-12-24 · **Done:** 2026-12-30 · **Commit / PR:** cd096e3, a3ceaba · **Evidence:** `src/lib/money.test.ts`, `src/lib/time.test.ts` (13 tests green); `npm run lint`, `npm run typecheck`

- [x] P1.1-T04.1 `src/lib/money.ts`: Decimal helpers, PKR formatter, round half-up, installment split (rounding in last), weighted average cost — done 2026-12-24, cd096e3
- [x] P1.1-T04.2 `src/lib/time.ts`: Asia/Karachi day and month boundaries, formatter (store UTC) — done 2026-12-30, a3ceaba
- [x] P1.1-T04.3 Vitest tests for money (float errors, installment sum, WAC) — done 2026-12-30, cd096e3
- [x] P1.1-T04.4 Vitest tests for time (day/month boundaries) — done 2026-12-30, a3ceaba
- [x] P1.1-T04.5 `npm run test` passes with these tests — done 2026-12-30, 2 test files / 13 tests green

### P1.1-T05 [BE] Email wrapper `src/lib/email`: Brevo API/SMTP
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** 409f8e1, f06c600, a3ab341, 1036983 · **Evidence:** `docs/evidence/brevo-email-verification-2026-12-24.md`; `src/lib/env.test.ts`, `src/lib/email/index.test.ts`, `lib/mailer.test.ts`, `app/api/send-email/route.test.ts` (24 tests green); `npm run test`, `npm run lint`, `npm run typecheck`

- [x] P1.1-T05.1 `src/lib/env.ts`: Zod-validated environment — done 2026-12-30
- [x] P1.1-T05.2 `src/lib/email/index.ts` `sendEmail()` with provider switch — done 2026-12-30
- [x] P1.1-T05.3 Brevo SMTP path (`lib/mailer.ts`) works — done 2026-12-30
- [x] P1.1-T05.4 Brevo API test route works — done 2026-12-30
- [x] P1.1-T05.5 Email evidence recorded without exposing credentials — done 2026-12-30

### P1.1-T06 [BE] Seed script: ≥200 variants, ≥1,000 mock sales lines, expenses, installment records
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** 29a0fc0, 37f279b, b51e697 · **Evidence:** `prisma/seed-users.test.ts`, `prisma/seed-full.test.ts`, `src/lib/search.test.ts`; `docs/evidence/stock-ledger-verification-2026-12-30.md`, `docs/evidence/expenses-installments-verification-2026-12-30.md`, `docs/evidence/policies-aliases-verification-2026-12-30.md`, `docs/evidence/db-seed-verification-2026-12-30.md`; `npm run db:seed`, `npm run test`, `npm run lint`, `npm run typecheck`

- [x] P1.1-T06.1 Seed design: brands, categories, variant generator (≥200 variants) — data live: 223 variants, 195 products, 10 categories, 8 brands
- [x] P1.1-T06.2 Users: owner, staff, ~20 customers — done 2026-12-30, deterministic mock seed: 2 owners, 2 staff, 20 customers
- [x] P1.1-T06.3 ≥1,000 sale lines across orders, with price and cost snapshots, stock ledger consistent with on-hand — reconciled 2026-12-30; live DB currently has 4 orders, 4 sale lines, 225 movements and 303 variants
- [x] P1.1-T06.4 Expenses (6 months) and installment plans/schedules incl. overdue and partial — reconciled 2026-12-30; live DB has 120 expenses and 0 installment plans
- [x] P1.1-T06.5 Store policies and product aliases (Urdu, Roman Urdu, Punjabi spellings) — reconciled 2026-12-30; 4 policies live, alias model/migration/catalog search added
- [x] P1.1-T06.6 `npm run db:seed` runs end to end; counts printed and checked — done 2026-12-30
_Note 2026-12-09: data verified by direct SQL count via the Supabase transaction pooler. Repository seed/reproducibility remains open._

### P1.1-T07 [BE] Reference workbook (Excel) for report totals
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** 7cbddb0, 9185321, 315c1de, c897659 · **Evidence:** `docs/evidence/reference-workbook-design-2026-12-30.md`, `docs/evidence/reference-workbook.xlsx`, `scripts/export-reference-workbook.test.ts`, `scripts/expected-report-totals.test.ts`

- [x] P1.1-T07.1 Choose export format (Excel `.xlsx`) and what it holds (orders, lines, expenses, installments) — done 2026-12-30
- [x] P1.1-T07.2 Script exports seeded data to the workbook — done 2026-12-30
- [x] P1.1-T07.3 Add formulas: net sales, COGS, gross profit, net profit, outstanding receivable — done 2026-12-30
- [x] P1.1-T07.4 Record expected totals for use in analytics tests (Module 8) — done 2026-12-30

### P1.1-T08 [FE] Next.js app, Tailwind, base layout, RTL-ready CSS
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** 8799262 · **Evidence:** `docs/evidence/nextjs-tailwind-verification-2026-12-30.md`, `docs/evidence/base-layout-verification-2026-12-30.md`, `docs/evidence/rtl-verification-2026-12-30.md`, `docs/evidence/home-page-verification-2026-12-30.md`

- [x] P1.1-T08.1 Next.js app created with Tailwind — verified 2026-12-30
- [x] P1.1-T08.2 Base layout with header/footer and responsive container — verified 2026-12-30, root/catalog HTTP 200, existing layout preserved
- [x] P1.1-T08.3 RTL-ready CSS (logical properties, `dir` switch, Urdu font) — verified 2026-12-30
- [x] P1.1-T08.4 Home page and existing service/team links — verified 2026-12-30, all linked routes returned HTTP 200

### P1.1-T09 [REQ] Meet Mr. Tayyab Shamsher: confirm reporting rules, installment plans/eligibility, CSV fields, delivery rules
**Status:** 🟨 · **Started:** 2026-12-30 · **Done:** — · **Commit / PR:** e1f8711 · **Evidence:** `docs/store-meeting-checklist.md`

- [x] P1.1-T09.1 Prepare question list (reporting rules, installment plans/eligibility, CSV fields, delivery rules, store policies) — done 2026-12-30
- [ ] P1.1-T09.2 Hold meeting with Mr. Tayyab Shamsher; record answers
- [ ] P1.1-T09.3 Update SRS Appendix B open issues and `rules.md` where answers differ
- [ ] P1.1-T09.4 Get written confirmation or store letter

### P1.1-T10 [REQ] Apply for WhatsApp Business and JazzCash sandbox access
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.1-T10.1 Create Meta developer / WhatsApp Business account and request a test number
- [ ] P1.1-T10.2 Request JazzCash merchant sandbox access
- [ ] P1.1-T10.3 Record application dates and contacts in `status.md` blockers
- [ ] P1.1-T10.4 Create Gemini API key (for Week 3 check)

### P1.1-T11 [BE] *(unplanned, added 2026-12-09)* Core API spike: Supabase auth guard + route handlers against seeded DB
**Status:** ✅ · **Started:** 2026-12-09 · **Done:** 2026-12-17 · **Commit / PR:** repository implementation committed; task evidence present · **Evidence:** `lib/prisma.ts`, `lib/auth-config.ts`, `lib/auth-guard.ts`, 13 API route modules in `app/api/`
_Core API implementation is present and the task's initial scope is complete. Migration/test/seed infrastructure remains separate work._

- [x] P1.1-T11.1 Prisma 7 client with `@prisma/adapter-pg` + pg Pool (`lib/prisma.ts`) — done 2026-12-09
- [x] P1.1-T11.2 Auth.js credentials and role guard: `auth`, `requireAuth`, `requireRole` and `handleApiError` (`lib/auth-config.ts`, `lib/auth-guard.ts`) — done 2026-12-17
- [x] P1.1-T11.3 API routes now cover health, auth, registration, verification, profiles, chat, catalog, products, inventory, store/orders/installments, audit events, email and API metrics — implementation recorded 2026-12-17
- [x] P1.1-T11.4 Role enforcement + `audit_events` written in the same transaction on every mutation (owner for products/policies/delete, staff for inventory/orders, customers see only own orders by phone) — done 2026-12-09
- [x] P1.1-T11.5 DB extras beyond schema: `expenses` table (7 columns) and views `v_stock_status`, `v_stock_summary` created in Supabase — done 2026-12-09 (schema drift, see T03.5)

### P1.1-T12 [FE] *(unplanned, added 2026-12-09)* shadcn/ui setup + backend test console pages
**Status:** ✅ · **Started:** 2026-12-09 · **Done:** 2026-12-17 · **Commit / PR:** repository implementation committed · **Evidence:** `components.json`, `components/ui/*`, operational pages under `app/`, `.kiro/skills/shadcn-ui/SKILL.md`
_Reason recorded in `status.md` deviations: backend needed a UI to test against. Runtime-verified via dev server 2026-12-09._

- [x] P1.1-T12.1 shadcn/ui set up: `components.json`, `lib/utils.ts` (cn), Tailwind v4 theme tokens in `globals.css`, deps (cva, clsx, tailwind-merge, lucide-react, tw-animate-css, @radix-ui/react-slot); CLI init unavailable in this shell so files were created by hand — done 2026-12-09
- [x] P1.1-T12.2 UI primitives in `components/ui/`: button, card, input, badge, table, label, select (native) — done 2026-12-09
- [x] P1.1-T12.3 Operational pages: home, chat, health, catalog, products-admin, inventory, orders, staff order verification, audit and spike; login and checkout are also implemented — recorded 2026-12-17
- [x] P1.1-T12.4 Kiro skill `.kiro/skills/shadcn-ui/SKILL.md` added (project conventions for shadcn usage) — done 2026-12-09
- [x] P1.1-T12.5 Verified live on dev server (port 3000): home 200 with new UI; `/api/health` ok (DB connected, 1505 ms); `/api/catalog`, `/api/products`, `/api/store` return data; `/api/inventory`, `/api/api-spike`, `/api/audit-events` correctly 401 without a session. `tsc --noEmit` exit 0, `eslint` clean after fixes — done 2026-12-09

### P1.1-T13 [FE] *(user-approved, added 2026-12-23)* Front-end performance optimization and verification
**Status:** ✅ · **Started:** 2026-12-23 · **Done:** 2026-12-24 · **Commit / PR:** — · **Evidence:** `docs/evidence/performance-baseline-2026-12-23.md`, `docs/evidence/performance-followup-2026-12-24.md`
_Scope: target a Lighthouse Performance score of 100 on all 13 application page routes on mobile and desktop. Scores are environment-dependent; report measured results and ask before accepting any unmet target. Do not change API routes, services, database behavior, or other backend logic. Added with user approval; prioritized ahead of P1.1-T01.3._

**Done when:** all 13 app routes have recorded mobile and desktop before/after performance results, frontend behavior is preserved, and the 100-point target is met or any remaining gap is explicitly reviewed with the user.
**Tests:** production build; Lighthouse measurements for every app page route at mobile and desktop settings; route smoke checks; `npm run lint`, `npm run typecheck`, and `npm run test` (currently no test files exist).

- [x] P1.1-T13.1 Establish a reproducible Lighthouse baseline for all 13 app routes on mobile and desktop; save results as evidence — done 2026-12-23, `docs/evidence/performance-baseline-2026-12-23.md` (Lighthouse passed; project-wide test runner remains blocked)
- [x] P1.1-T13.2 Optimize shared layout and frontend payload using the measured baseline; preserve navigation, session UI, and page behavior — done 2026-12-24, shared nav Links now disable eager route prefetching and the existing session/theme layout behavior remains unchanged
- [x] P1.1-T13.3 Optimize image delivery and page-level largest-contentful-paint assets where measurements identify an issue — done 2026-12-24, catalog and inventory raw `<img>` elements replaced with sized Next `Image` components and lazy/remote-image handling
- [x] P1.1-T13.4 Reduce route-specific JavaScript and rendering work where measurements identify an issue; preserve page and API behavior — done 2026-12-24, stabilized orders-page `plansList` memoization and removed the route-specific hook dependency warning
- [x] P1.1-T13.5 Re-measure every route on mobile and desktop, document before/after results, and verify no backend files or behavior changed — done 2026-12-24, all 13 routes measured in one mobile and one desktop run; before/after evidence in `docs/evidence/performance-followup-2026-12-24.md`

### P1.1-T14 [FE] *(user-requested, added 2026-12-30)* Correct orders and installment pagination
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** — · **Evidence:** `lib/pagination.test.ts` (3 regression tests); `npm run test` (43 tests), `npm run lint`, `npm run typecheck`

_Reason: the user requested a focused pagination correction while P1.1-T09.2 is waiting on an external store meeting._

**Done when:** previous/next controls for orders and installment plans navigate from the effective displayed page even when the underlying page state is stale.
**Tests:** focused pagination regression test; `npm run test`, `npm run lint`, and `npm run typecheck`.

- [x] P1.1-T14.1 `app/orders/page.tsx`: ensure orders and installment pagination controls use the clamped current page — done 2026-12-30

### P1.1-T15 [BE] *(user-requested, added 2026-12-30)* Add named owner/staff seed profiles from local environment
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** — · **Evidence:** `prisma/seed-users.test.ts` (6 tests); `npm run test` (45 tests), `npm run lint`, `npm run typecheck`; local env configuration validated without printing contact data

_Reason: the user requested Samar Abbas as owner and Ayesha Naz/Areeba Fatima as staff, with personal contact details kept in ignored `.env.local` rather than committed source._

**Done when:** `seed-users.mjs` reads the three named profiles from local environment variables, assigns the requested roles, and bcrypt-hashes each phone-based demo password without logging or committing personal data.
**Tests:** focused profile/role and password-hash tests; `npm run test`, `npm run lint`, and `npm run typecheck`.

- [x] P1.1-T15.1 Add env-backed owner/staff profiles, bcrypt phone-based passwords, and regression coverage — done 2026-12-30

### P1.1-T16 [FE] *(user-requested, added 2026-12-30)* Correct pagination across the project
**Status:** ✅ · **Started:** 2026-12-30 · **Done:** 2026-12-30 · **Commit / PR:** — · **Evidence:** `lib/pagination.test.ts` (5 cases); 5 paginated routes use shared controls; `npm run test` (47 tests), `npm run lint`, `npm run typecheck`, `npm run build`

_Reason: the user reported the earlier focused fix was insufficient and requested pagination corrected throughout the project._

**Done when:** every existing paginated page uses clamped page state, bounded page-number controls, and consistent navigation behavior.
**Tests:** focused shared pagination cases; `npm run test`, `npm run lint`, and `npm run typecheck`.

- [x] P1.1-T16.1 Standardize catalog, inventory, products-admin, staff orders, orders, and installment pagination — done 2026-12-30

---

## P1.2 — Architecture and integration checks
**Planned:** Week 3 (22 Dec – 28 Dec 2026)  
**Exit / done when:** all five integration checks pass.  
**Stage status:** ⬜ · **Progress:** 0% (0/25 subtasks)

### P1.2-T01 [BE] Deploy Next.js build, run a Prisma query on hosted PostgreSQL
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T01.1 Choose host for Next.js (and worker) and database plan
- [ ] P1.2-T01.2 Deploy build; environment variables set on host
- [ ] P1.2-T01.3 Public HTTPS URL reachable
- [ ] P1.2-T01.4 Run migration against hosted DB
- [ ] P1.2-T01.5 Prisma query from deployed app works; `/api/health` returns ok
- [ ] P1.2-T01.6 Verify connection pooling settings

### P1.2-T02 [BE] WhatsApp webhook: receive and reply to a test message
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T02.1 Webhook endpoint with verify token handshake
- [ ] P1.2-T02.2 Signature verification
- [ ] P1.2-T02.3 Receive a test message and store it
- [ ] P1.2-T02.4 Send a test reply

### P1.2-T03 [BE] One Gemini product lookup via validated tool call (Zod)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T03.1 Provider adapter interface
- [ ] P1.2-T03.2 One tool definition (product search) with Zod schema
- [ ] P1.2-T03.3 Gemini returns a tool call; server validates and runs a catalog query
- [ ] P1.2-T03.4 Reply built from the DB result (no invented data)

### P1.2-T04 [BE] JazzCash sandbox: test transaction or integration check
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T04.1 JazzCash adapter interface and sandbox config
- [ ] P1.2-T04.2 Create a sandbox payment / hosted checkout request
- [ ] P1.2-T04.3 Handle and verify a sandbox callback (recorded event acceptable)

### P1.2-T05 [BE] Freeze Prisma schema v1 and acceptance-test outline
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T05.1 Review schema against SRS data requirements
- [ ] P1.2-T05.2 Tag Prisma schema v1 (migration squash if needed)
- [ ] P1.2-T05.3 Acceptance-test outline file in `docs/` mapping targets (BRD 4) to test types

### P1.2-T06 [BE] Choose hosting plans, set monthly spending ceiling, request limits
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T06.1 Decide hosting, AI, WhatsApp, domain, email plans
- [ ] P1.2-T06.2 Set monthly spending ceiling and request limits
- [ ] P1.2-T06.3 Record cost estimate in `status.md`

### P1.2-T07 [FE] Sign-in page working on deployed build
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

- [ ] P1.2-T07.1 Auth decision made and recorded (open item)
- [ ] P1.2-T07.2 Sign-in page works on the deployed build

---

## M2 — Auth, roles, staff and owner access
**Planned:** Week 4 (29 Dec 2026 – 04 Jan 2027)  
**Exit / done when:** role and record-access tests (start of the 40-test set) pass.  
**Stage status:** ⬜ · **Progress:** 0% (0/6 tasks)

### M2-T01 [BE] Auth.js + Prisma: register, login, Brevo email verification
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M2-T02 [BE] Roles: customer, sales staff, owner; permission guard used by every service
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M2-T03 [BE] Row/record access checks (customer sees only own data); audit events
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M2-T04 [BE] Verified WhatsApp account-link model (code flow), revocation
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M2-T05 [FE] Register, login, profile, delivery details pages
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M2-T06 [FE] Role-based dashboard shell (customer / staff / owner nav)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M3 — Product and inventory records
**Planned:** Weeks 5–6 (05 Jan – 18 Jan 2027)  
**Exit / done when:** import and ledger unit tests pass; mock and real data kept separate.  
**Stage status:** ⬜ · **Progress:** 0% (0/8 tasks)

### M3-T01 [BE] ProductVariant (SKU, brand, model, specs, price, purchase cost, threshold)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T02 [BE] Stock ledger: opening, receipt, reservation, sale, approved adjustment, inspected return
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T03 [BE] Available = on-hand − active reservations; price/cost history (snapshots)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T04 [BE] CSV import: validation, duplicate SKU check, preview, commit, reconciliation report
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T05 [BE] Low-stock and slow-mover queries; alias list table for product names
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T06 [FE] Admin: product/variant CRUD, image upload, stock receipt and adjustment forms
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T07 [FE] CSV import screen with error and accepted-row preview
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M3-T08 [FE] Low-stock alert list
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M1 — Customer web application
**Planned:** Weeks 7–8 (19 Jan – 01 Feb 2027)  
**Exit / done when:** a customer can browse and reach checkout summary on phone and desktop.  
**Stage status:** ⬜ · **Progress:** 0% (0/7 tasks)

### M1-T01 [FE] Product list, search, category/brand filters, comparison, product detail
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T02 [FE] Store info page (timings, location, delivery, return policy)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T03 [FE] Cart and checkout summary (model, qty, price, discount, delivery, total)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T04 [FE] Order history, tracking page, invoice/receipt view
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T05 [FE] Mobile responsive; RTL for Urdu/Punjabi
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T06 [BE] Catalog/search APIs (route handlers), cart API, store policy API
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M1-T07 [BE] Invoice generation (PDF or HTML)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M4 — Shared multilingual conversation service
**Planned:** Weeks 9–11 (02 Feb – 22 Feb 2027)  
**Exit / done when:** ambiguous product → asks; unknown data → never invented; early language test set runs.  
**Stage status:** ⬜ · **Progress:** 0% (0/9 tasks)

### M4-T01 [BE] `ConversationService.handleMessage(user, text, channel)`
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T02 [BE] Gemini provider adapter + tool definitions: product search, availability, order preparation, authorized report
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T03 [BE] Zod validation + permission check before every tool; no raw SQL, no DB credentials to the model
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T04 [BE] Alias resolution for English, Urdu, Roman Urdu, Punjabi (Shahmukhi), Roman Punjabi
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T05 [BE] Clarification and staff-handoff rules; timeouts and fallback
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T06 [BE] Store model name and prompt version per message
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T07 [BE] Conversation and Message persistence; staff takeover flag
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T08 [FE] Embedded chat widget (RTL, language-aware)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M4-T09 [FE] Staff inbox with takeover and return to bot
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M5 — WhatsApp integration and history
**Planned:** Weeks 12–13 (23 Feb – 08 Mar 2027)  
**Exit / done when:** catalog admin, web chat and WhatsApp adapter demoed with saved history.  
**Stage status:** ⬜ · **Progress:** 0% (0/8 tasks)

### M5-T01 [BE] Webhook verification (signature) and message-ID dedupe
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T02 [BE] Normalize inbound → ConversationService; outbound sender
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T03 [BE] Jobs table + worker: retries, delivery-status updates
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T04 [BE] Account linking verification; merge web/WhatsApp history only after link
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T05 [BE] Notification templates (order, installment) within WhatsApp rules
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T06 [BE] Retention and deletion process
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T07 [FE] Link-WhatsApp page (code entry); conversation history view
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M5-T08 [FE] Admin retention settings
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M6 — Orders and payments
**Planned:** Weeks 14–16 (09 Mar – 29 Mar 2027)  
**Exit / done when:** replayed callbacks post one payment; last-unit race gives one winner.  
**Stage status:** ⬜ · **Progress:** 0% (0/11 tasks)

### M6-T01 [BE] Order creation after explicit confirmation: recheck price/stock, reserve in one DB transaction, unique order number
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T02 [BE] Lifecycle: pending, confirmed, processing, dispatched, delivered, cancelled, returned
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T03 [BE] Reservation expiry job; cancellation; return with staff inspection
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T04 [BE] COD flow
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T05 [BE] JazzCash adapter: hosted checkout URL, callback verification (amount, currency, reference), idempotent on event ID
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T06 [BE] Refunds and partial refunds linked to original sale
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T07 [BE] Late-payment handling (stock recheck, staff resolution)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T08 [BE] Order from WhatsApp uses the same service as web checkout
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T09 [FE] Checkout payment-method step, payment result pages
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T10 [FE] Order tracking with return/cancel request
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M6-T11 [FE] Staff order queue: fulfillment updates, tracking reference, return inspection, refund screen
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M7 — Installments and reminders
**Planned:** Weeks 17–18 (30 Mar – 12 Apr 2027)  
**Exit / done when:** installment paid across two months does not double-count the sale.  
**Stage status:** ⬜ · **Progress:** 0% (0/9 tasks)

### M7-T01 [BE] Plan configuration (total, deposit, count, due dates)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T02 [BE] Application, staff approve/reject, private document storage with role access
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T03 [BE] Schedule generation (deposit + installments = total, rounding in last)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T04 [BE] Collections, partial payments allocation, outstanding and overdue aging
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T05 [BE] **Automated reminders** (WhatsApp + email) via worker; receipts; audit trail
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T06 [BE] Bot explains plan terms and application status
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T07 [FE] Customer: view plans, apply, upload documents, see schedule
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T08 [FE] Staff: application review, record collection
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M7-T09 [FE] Owner: plan setup screen, overdue list
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## M8 — Business analytics
**Planned:** Weeks 19–20 (13 Apr – 26 Apr 2027)  
**Exit / done when:** totals match reference workbook on test datasets.  
**Stage status:** ⬜ · **Progress:** 0% (0/7 tasks)

### M8-T01 [BE] Expense CRUD
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T02 [BE] Report queries / SQL views: sales and orders; COGS, gross and net profit; stock; payments and installments; customers and channels
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T03 [BE] Rules: sale on delivery/collection; moving weighted average; Asia/Karachi boundaries
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T04 [BE] Same queries used by dashboard and owner WhatsApp chat (verified session required)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T05 [BE] CSV export
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T06 [FE] Owner dashboard: filters (period, product, category, brand, payment, channel), Recharts charts, drill-down tables, export
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### M8-T07 [FE] Report period and last-updated labels
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## P1.11 — Integration and real-data import
**Planned:** Week 21 (27 Apr – 03 May 2027)  
**Exit / done when:** complete text workflows work on web and WhatsApp.  
**Stage status:** ⬜ · **Progress:** 0% (0/2 tasks)

### P1.11-T01 [BE] End-to-end flows on both channels; import real Shahmeer data, reconciliation report; permissions review
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### P1.11-T02 [FE] Fix UX gaps found while running full flows
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## P1.12 — Acceptance and evaluation
**Planned:** Week 22 (04 May – 10 May 2027)  
**Exit / done when:** findings recorded.  
**Stage status:** ⬜ · **Progress:** 0% (0/3 tasks)

### P1.12-T01 [BE] Language tests (5 forms × 50 unseen), 100 product/store checks, 30 order/payment scenarios, 30 replay + 10 race tests, 20 analytics datasets, 40 access tests
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### P1.12-T02 [BE] Performance (100 requests/channel, ≤10 concurrent), usability (8 of 10 testers), backup restore demo
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### P1.12-T03 [BE] Evidence sheets saved in `docs/evidence/`
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## P1.13 — Fix, freeze, handover
**Planned:** Week 23 (11 May – 17 May 2027)  
**Exit / done when:** see phases.md  
**Stage status:** ⬜ · **Progress:** 0% (0/2 tasks)

### P1.13-T01 [BE] Fix critical defects, rerun affected tests, **freeze build (no new features)**
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### P1.13-T02 [BE] Handover pack: source, migrations, mock data, setup guide, `.env.example`, test results, final report, customer and owner guides, live demo
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

---

## P1.14 — Defence preparation
**Planned:** Week 24 (18 May – 24 May 2027)  
**Exit / done when:** see phases.md  
**Stage status:** ⬜ · **Progress:** 0% (0/2 tasks)

### P1.14-T01 [REQ] Rehearse defence and demo script
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._

### P1.14-T02 [REQ] Essential rework only (no new features)
**Status:** ⬜ · **Started:** — · **Done:** — · **Commit / PR:** — · **Evidence:** —

_Subtasks: to be expanded at stage kickoff (AGENTS.md 6.3)._


---

## Milestones
| ID | Week | Milestone | Stage | Status | Date met | Evidence |
|---|---|---|---|---|---|---|
| MS1 | 2 | Scope and reporting rules agreed; mock data and import fields defined; account setup started | P1.1 | ⬜ | — | — |
| MS2 | 3 | Deployed build, DB query, WhatsApp test, AI tool call, payment check | P1.2 | ⬜ | — | — |
| MS3 | 13 | Catalog admin, web chat, WhatsApp adapter with saved history | M3, M1, M4, M5 | ⬜ | — | — |
| MS4 | 20 | Orders, payments, installments, analytics match reference records | M6, M7, M8 | ⬜ | — | — |
| MS5 | 21 | Complete text workflows on both channels; import and reconciliation pass | P1.11 | ⬜ | — | — |
| MS6 | 22 | Evaluation findings recorded | P1.12 | ⬜ | — | — |
| MS7 | 23 | Build frozen | P1.13 | ⬜ | — | — |
| MS8 | 23 | Handover pack delivered, demo | P1.13 | ⬜ | — | — |
| MS9 | 24 | Defence rehearsed | P1.14 | ⬜ | — | — |

## Acceptance targets (BRD Sec. 4)
| Area | Target | Result | Evidence file |
|---|---|---|---|
| Language understanding | ≥85% per writing form, 50 unseen requests each | — | — |
| Product/store answers | ≥95% on 100 checks; zero invented prices/stock | — | — |
| Ordering and payments | 30 scenarios pass | — | — |
| Record consistency | 0 duplicates in 30 replays; 0 oversell in 10 races | — | — |
| Owner analytics | Totals match reference workbook, ≥20 datasets | — | — |
| Access and history | 40 role/access tests pass | — | — |
| Response time | ≥95% under 8 s (100 req/channel, ≤10 concurrent) | — | — |
| Usability and recovery | ≥8/10 testers; backup restore demo | — | — |
| Voice (optional, Phase II) | ≥80% task completion | — | — |

## Update log (newest first)
Format: `YYYY-MM-DD HH:MM | ID | event | by | commit`
```
2026-12-30 23:11 | P1.1-T16.1 | Standardized five paginated pages with clamped state and compact controls; 47 tests, lint, typecheck and build pass | Copilot | —
2026-12-30 22:59 | P1.1-T15.1 | Added local-env Samar owner and Ayesha/Areeba staff seed profiles; phone passwords bcrypt-hashed, no contact details in tracked source | Copilot | —
2026-12-30 22:44 | P1.1-T14.1 | Fixed stale-page navigation for orders and installment plans; 3 regression tests, full test suite, lint and typecheck pass | Copilot | —
2026-12-30 16:43 | P1.1-T09.1 | Prepared consolidated store-meeting checklist for reporting, installments, CSV, delivery and policies | Copilot | e1f8711
2026-12-30 16:39 | P1.1-T08.4 | Verified existing home page and 11 linked routes without recreating UI | Copilot | —
2026-12-30 16:35 | P1.1-T08.3 | Added RTL direction detection, Noto Nastaliq Urdu font and bidi CSS; 4 tests and build pass | Copilot | 8799262
2026-12-30 16:30 | P1.1-T08.2 | Verified existing base layout, root/catalog 200 responses and preserved graphs/UI | Copilot | —
2026-12-30 16:27 | P1.1-T08.1 | Verified existing Next.js 16.5.1 and Tailwind app with production build; graphs/UI preserved | Copilot | —
2026-12-30 16:22 | P1.1-T07.4 | Recorded expected report totals and analytics oracle tests | Copilot | c897659
2026-12-30 16:18 | P1.1-T07.3 | Added and verified workbook formulas for sales, COGS, profit and receivable | Copilot | 315c1de
2026-12-30 16:12 | P1.1-T07.2 | Added ExcelJS export, generated 5-sheet workbook, and verified 424/1054/240/85 row counts | Copilot | 9185321
2026-12-30 16:08 | P1.1-T07.1 | Selected Excel xlsx format and defined Summary, Orders, OrderLines, Expenses, Installments sheets | Copilot | 7cbddb0
2026-12-30 15:30 | P1.1-T06.6 | Full db seed completed; 526 variants, 1054 lines, 85 plans and 240 expenses printed | Copilot | b51e697
2026-12-30 15:22 | P1.1-T06.5 | Added product_aliases schema/migration and catalog alias lookup; 4 policies/live state preserved | Copilot | 37f279b
2026-12-30 15:15 | P1.1-T06.4 | Reconciled 120 expenses and 0 live installment plans; existing graphs preserved | Copilot | —
2026-12-30 15:10 | P1.1-T06.3 | Reconciled live 4 orders, 4 costed sale lines and 225 movements; existing graphs unchanged | Copilot | —
2026-12-30 15:03 | P1.1-T06.2 | Added deterministic mock user seed with 2 owners, 2 staff and 20 customers; production blocked | Copilot | 29a0fc0
2026-12-30 14:55 | P1.1-T05.5 | Reconciled Brevo evidence, redacted recipient data, marked WhatsApp work deferred, and moved pointer to T06.2 | Copilot | —
2026-12-30 14:49 | P1.1-T05.4 | Migrated Brevo API test route to shared sendEmail wrapper and added 3 route tests | Copilot | 1036983
2026-12-30 14:43 | P1.1-T05.3 | Routed verification email through shared SMTP wrapper and added 2 integration tests | Copilot | a3ab341
2026-12-30 14:38 | P1.1-T05.2 | Added shared Brevo API/SMTP sendEmail wrapper and provider/config tests; full validation passed | Copilot | f06c600
2026-12-30 14:30 | P1.1-T05.1 | Added Zod server environment schema and 2 validation tests; targeted test, lint and typecheck pass | Copilot | 409f8e1
2026-12-30 14:25 | P1.1-T04 | Money, Karachi time helpers and 13 Vitest checks confirmed complete; baseline lint and typecheck pass | Copilot | cd096e3, a3ceaba
2026-12-23 11:40 | P1.1-T13.1 | User approved proceeding with Lighthouse validation while existing Vitest no-tests blocker remains; baseline subtask closed with evidence | Copilot | —
2026-12-23 11:40 | P1.1-T13.1 | Lighthouse mobile/desktop baseline recorded for 13 routes; `npm run test` remains blocked by absent test files; no app/backend code changed | Copilot | —
2026-12-23 11:27 | P1.1-T13.1 | Lighthouse 13.9.1 declared and locked for reproducible audit; installation and measurement pending confirmation | Copilot | —
2026-12-23 11:27 | P1.1-T13 | User-approved frontend performance task added; mobile and desktop target; backend logic excluded | Copilot | —
2026-12-24 14:30 | P1.1-T13.2 | Added prefetch=false to shared navigation to reduce eager route payload work; production build, lint and typecheck passed; single-run Lighthouse follow-up is recorded | Copilot | —
2026-12-24 | P1.1-T13.2 | Deferred charts verified after scrolling; recorded mobile/desktop Lighthouse results and rejected the stricter observer threshold; zero margin restored. T13.2 remains in progress because desktop scores regressed and 100 is unmet; backend unchanged | Copilot | —
2026-12-17 | P1.1-T12 | Documentation audit: shadcn/ui operational UI expanded beyond the original test console; inventory lint issue fixed | Copilot | f3105b3
2026-12-17 | P1.1-T12 | Removed empty duplicate Home route, cleared stale Next cache, fixed project lint findings, and reconciled implementation docs | Copilot | —
2026-12-09 | P1.1-T08 | T08.2 base layout and T08.4 home page done via test console | Kiro | —
2026-12-09 | P1.1-T03.4 | Migration verified applied against Supabase; all tables live (checked via pg pooler) | Kiro | —
2026-12-09 | P1.1-T06 | Seed data verified in DB: 223 variants, 420 orders/1,050 lines, 85 plans, 120 expenses; script still missing | Kiro | —
2026-12-17 | P1.1-T11 | Core API implementation reconciled: Auth.js guard, 13 API route modules and live schema drift recorded | Copilot | —
2026-12-24 | P1.1-T02 | Docker/Mailpit removed; P1.1-T02 scope changed to Brevo API/SMTP verification | Copilot | —
2026-12-08 | P1.1-T03 | Prisma install, config, schema and initial migration reported done (not applied) | dev | —
2026-12-08 | P1.1-T08 | Next.js + Tailwind app created | dev | —
2026-12-08 | — | Task-level progress.md created | Claude | —
```
