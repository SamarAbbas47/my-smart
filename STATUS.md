# status.md — Current Status

_Last updated: 2026-12-30 · Update rules: `AGENTS.md` Section 6.6_

## Current pointer (update on every subtask start/finish)
```
Stage: P1.1 · Task: P1.1-T09 · Subtask: P1.1-T09.2 (Hold store meeting) · next: P1.1-T09.3 · Since: 2026-12-30 · Blocked: waiting on external store meeting
```
**Last completed (2026-12-30):** P1.1-T07 complete; expected report totals recorded for analytics tests.
**Last completed (2026-12-30):** P1.1-T08.4 existing home page and all linked service/team routes returned HTTP 200; no UI recreation.
**Last completed (2026-12-30):** P1.1-T15.1 named owner/staff profiles read from `.env.local`; 45 tests, lint and typecheck pass.
**Last completed (2026-12-30):** P1.1-T16.1 standardized pagination across five list pages; 47 tests, lint, typecheck and production build pass.
**Last completed (2026-12-30):** P1.1-T14.1 orders and installment pagination corrected; 43 tests, lint and typecheck pass.
**Last completed (2026-12-30):** P1.1-T09.1 store-meeting question checklist prepared.
**Next up:** P1.1-T09.2 hold the store meeting once externally scheduled. WhatsApp implementation remains deferred.

## Snapshot
| Item | Value |
|---|---|
| Phase | I (Core Conversational Commerce and Store Operations) |
| Current stage | P1.1 Setup and requirements (Weeks 1–2, 08–21 Dec 2026) |
| Current week | Week 3 of 24 |
| Stage progress | 53/66 subtasks ≈ 80.3% (see `progress.md` Dashboard; includes unplanned tasks T11–T16) |
| Phase I overall | ~7.0% (weighted rule, AGENTS.md 6.8) |
| Next milestone | MS1 (Week 2): scope and reporting rules agreed; mock data and import fields defined; account setup started |
| Release freeze / Handover | Week 22 end / Week 23 (11–17 May 2027) |
| Developer | 1 (solo): backend + frontend |

## Environment facts (keep in sync with AGENTS.md Section 5)
| Fact | State |
|---|---|
| Next.js 16.5.1 + Tailwind app | exists (`app/`; 13 page files and 13 API route modules) |
| Prisma 7.10.1 + `@prisma/adapter-pg` driver adapter | exists (`lib/prisma.ts`, pg Pool) |
| Prisma schema and config | exists — 13 models; **drift**: DB has `expenses` table + `v_stock_status`/`v_stock_summary` views not in schema; planned models Payment, Refund, Expense, Conversation, Message, Job, InstallmentSchedule not yet in schema |
| Database | Supabase PostgreSQL (pooler `aws-0-ap-northeast-2`); transaction pooler (DATABASE_URL) reachable and queryable |
| Initial migration | **applied** — verified 2026-12-09 (all schema tables live in `public`) |
| Seed data | live DB on 2026-12-30 has 303 variants, 4 orders, 4 order items, 225 inventory movements, 0 installment plans, 120 expenses, 8 profiles (2 owner, 6 customer), 4 store policies; deterministic user seed exists in `prisma/seed-users.mjs` |
| Authentication | Auth.js v5 credentials + bcrypt + JWT, registration, verification, profile roles and guard helpers are implemented |
| API routes | Implemented: health, chat, auth, register, verify-email, profiles, catalog, products, inventory, store, audit-events, send-email and api-spike |
| Frontend | shadcn/ui operational console: home, chat, health, catalog, products, inventory, orders, staff order verification, audit and spike pages; login and checkout pages are also present |
| Docker Compose / Mailpit | removed; PostgreSQL remains hosted on Supabase |
| Worker | not added |
| Test files | 13 Vitest suites; 45 tests pass |
| `.env.example` | exists with placeholder-only values |
| Git | P1.1-T09.1 committed as `e1f8711`; existing work remains preserved |

## Blockers
| # | Item | Since | Impact | Owner | Next action |
|---|---|---|---|---|---|
| 1 | `DIRECT_URL` (session pooler, port 5432) unreachable — `prisma migrate status` fails P1001; transaction pooler works | 2026-12-09 | future migrations via CLI | dev | check Supabase project status / pooler host+port in `DIRECT_URL` |
| 2 | WhatsApp Business / Meta account not requested | 2026-12-08 | P1.2-T02, M5 | dev | P1.1-T10 |
| 3 | JazzCash sandbox access not requested | 2026-12-08 | P1.2-T04, M6 | dev | P1.1-T10 |
| 4 | Real store data format unknown | 2026-12-08 | M3 import, P1.11 | dev | P1.1-T09 |
| 5 | Reporting rules/installment eligibility not confirmed by store | 2026-12-08 | M7, M8 | dev | P1.1-T09 |

## Open decisions
| Decision | Options | Needed by |
|---|---|---|
| Hosting (app, worker) | not decided (database decided: Supabase) | Week 3 |
| Monthly spending ceiling, request limits | not decided | Week 3 |
| Gemini model | after multilingual benchmark | Week 3–9 |
| Weekly hours available | plan needs about 38–40 h/week | Week 1 |

## Decisions made
- Client store: Shahmeer Electronics (Mr. Tayyab Shamsher, Bhagtanwala, Sargodha).
- Stack: Next.js 16, Prisma, PostgreSQL, Brevo email (implemented).
- **Database: Supabase PostgreSQL (region ap-northeast-2) via poolers — decided by implementation 2026-12-09; local Docker Postgres dropped from P1.1-T02.**
- **Authentication: Auth.js v5 credentials provider with Prisma profiles, bcrypt and JWT sessions — implemented 2026-12-17.**
- **Prisma major: 7.10.1 with `@prisma/adapter-pg` driver adapter in `lib/prisma.ts` — open item closed 2026-12-09.**
- **UI library: shadcn/ui (new-york, neutral, Tailwind v4) — decided 2026-12-09; CLI init not usable in this shell, files hand-created from official source.**
- **2026-12-23:** Lighthouse 13.9.1 selected as a dev-only audit tool; added to `package.json` and lockfile with user approval, then installed with separate approval. Baseline measured locally for 13 routes in mobile and desktop modes.
- **2026-12-24:** Authenticated smoke checks confirmed deferred charts render after scrolling. A stricter observer threshold had lower single-run Lighthouse scores and was reverted to zero margin; results are in `docs/evidence/performance-followup-2026-12-24.md`. Backend unchanged.
- **2026-12-30:** User-requested named seed identities read from ignored `.env.local`; their phone-number demo passwords are bcrypt-hashed, and the seed remains blocked in production. Phone-number passwords are weak and must not be used for production accounts.
- **2026-12-30:** Existing paginated lists share `lib/pagination.ts` for page clamping, adjacent-page navigation, and bounded page-number controls.
- **2026-12-23:** User approved continuing front-end performance work using Lighthouse, lint and typecheck validation while the pre-existing `npm run test` no-files blocker remains open.
- Solo developer plan; module order in `phases.md`; handover Week 23.
- Automated reminders are Phase I; Phase II is voice only.
- Week 1 = 2026-12-08.
- Task-level tracking with update triggers (AGENTS.md Section 6), decided 2026-12-08.
- **2026-12-23:** User approved a front-end-only performance task, targeting 100 on all 13 routes for mobile and desktop; backend logic is explicitly out of scope. Lighthouse scores must be measured and not assumed.

## Deviations from plan
| Date | Deviation | Approved by |
|---|---|---|
| 2026-12-08 | Solo plan: contingency removed, evaluation 1 week, handover Week 23 (original plan: Week 22) | pending supervisor |
| 2026-12-09 | Unplanned early build of full API surface + auth guard + seeded DB (P1.1-T11) instead of staying on T03.4/T04/T05 order | dev (log-only) |
| 2026-12-09 | Unplanned shadcn/ui test console (P1.1-T12) built ahead of T04/T05 to make the backend testable in a browser | dev (log-only) |
| 2026-12-24 | Docker Compose/Mailpit removed; Brevo is the implemented email service | dev (log-only) |
| 2026-12-09 | Seed data loaded directly into DB without a repo script; P1.1-T06.6 remains open | dev (log-only) |
| 2026-12-23 | Added user-approved P1.1-T13 performance task and prioritized it ahead of P1.1-T01.3; frontend only, no backend changes | user |
| 2026-12-23 | Continue Lighthouse-based frontend optimization while `npm run test` remains blocked by absent project test files | user |
| 2026-12-30 | Added and completed user-requested P1.1-T14 focused pagination correction while P1.1-T09.2 waits on an external store meeting | user |
| 2026-12-30 | Added user-requested P1.1-T15 for environment-backed owner/staff profiles; contact details stay local and phone-based demo passwords are hashed | user |
| 2026-12-30 | Added user-requested P1.1-T16 to standardize all existing project pagination after the focused orders-page fix proved insufficient | user |

## Risks (top)
| Risk | Mitigation |
|---|---|
| Single developer, every module on the critical path | Weekly demo, small commits, keep progress current, use cut list early |
| Large setup/integration surface with many planned modules still incomplete | complete one task at a time; update this file and progress.md together |
| Schema drift (DB has `expenses` + views not in Prisma schema) | introspect and reconcile before next migration |
| Wrong or invented AI answers | Tools only, Zod validation, clarify or hand off |
| Schedule slip | Cut list (`phases.md` Section 9) |

## Week 3 integration checklist
- [ ] Deployed Next.js build with DB query and sign-in
- [ ] WhatsApp test message received and replied
- [ ] One validated Gemini tool call against the catalog
- [ ] JazzCash sandbox check
- [ ] Schema v1 frozen, acceptance-test outline written
- [ ] Spending ceiling and hosting set

## Change log of this file (newest first)
```
2026-12-30 | P1.1-T14 | User-requested orders/installments pagination fix added as a focused task; current pointer moved off external meeting | Copilot | —
2026-12-30 | P1.1-T16.1 | Standardized project pagination across catalog, inventory, products-admin, staff orders, and orders/installments; full validation passed | Copilot | —
2026-12-30 | P1.1-T16 | Started project-wide pagination correction after reviewing catalog, inventory, product admin, orders and installment flows | Copilot | —
2026-12-30 | P1.1-T15.1 | Added environment-backed named owner/staff profiles; personal contact data remains outside tracked source; full checks pass | Copilot | —
2026-12-30 | P1.1-T15 | Started environment-backed named owner/staff seed profile update; personal contact data remains outside tracked source | Copilot | —
2026-12-30 | P1.1-T14.1 | Corrected stale-page navigation for both orders and installment tables; regression tests, full suite, lint and typecheck pass | Copilot | —
2026-12-30 | P1.1-T09.1 | Store-meeting question checklist prepared; pointer moved to external meeting | Copilot | —
2026-12-30 | P1.1-T08.4 | Existing home page and linked routes verified; pointer moved to P1.1-T09.1 | Copilot | —
2026-12-30 | P1.1-T08.3 | RTL-ready CSS and Urdu font support verified; existing graphs/UI preserved | Copilot | —
2026-12-30 | P1.1-T08.2 | Existing header/footer/container layout verified; pointer moved to T08.3 | Copilot | —
2026-12-30 | P1.1-T08.1 | Existing Next.js/Tailwind app verified by production build; moved pointer to T08.2 | Copilot | —
2026-12-30 | P1.1-T07.4 | Expected totals oracle completed; pointer moved to P1.1-T08.1 | Copilot | —
2026-12-30 | P1.1-T07.3 | Summary formulas added and verified; pointer moved to expected totals | Copilot | —
2026-12-30 | P1.1-T07.2 | XLSX exporter and artifact verified; moved pointer to workbook formulas | Copilot | —
2026-12-30 | P1.1-T07.1 | Excel workbook design completed; moved pointer to export script subtask | Copilot | —
2026-12-30 | P1.1-T06.6 | Full npm run db:seed completed and counts recorded; moved pointer to P1.1-T07.1 | Copilot | —
2026-12-30 | P1.1-T06.5 | Store policies and alias support reconciled; migration awaiting unreachable DIRECT_URL | Copilot | 37f279b
2026-12-30 | P1.1-T06.4 | Live expense/installment reconciliation completed; existing graphs preserved; pointer moved to T06.5 | Copilot | —
2026-12-30 | P1.1-T06.3 | Reconciled live sale-line and ledger counts; existing graphs and UI preserved | Copilot | —
2026-12-30 | P1.1-T06.2 | Added deterministic 24-profile mock seed and production guard; moved pointer to T06.3 | Copilot | —
2026-12-30 | P1.1-T05.5 | Brevo evidence reconciled; WhatsApp kept deferred; pointer moved to P1.1-T06.2 | Copilot | —
2026-12-30 | P1.1-T05.4 | API test route migrated to shared wrapper; 3 route tests pass | Copilot | —
2026-12-30 | P1.1-T05.3 | Verification SMTP mailer now uses the shared wrapper; integration tests pass | Copilot | —
2026-12-30 | P1.1-T05.2 | Added shared Brevo API/SMTP email wrapper; API/SMTP/fallback tests pass; pointer moved to T05.3 | Copilot | —
2026-12-30 | P1.1-T05.1 | Added Zod server environment validation and tests; moved pointer to P1.1-T05.2 | Copilot | 409f8e1
2026-12-30 | P1.1-T05.1 | Added Zod server environment validation and tests; moved pointer to P1.1-T05.2 | Copilot | —
2026-12-23 | P1.1-T13.1 | Baseline subtask completed with all-route Lighthouse evidence; proceed with FE work under user-approved test-gate deviation | Copilot | —
2026-12-23 | P1.1-T13.1 | 13-route Lighthouse baseline saved; tests, lint, typecheck results recorded; no app/backend code changed | Copilot | —
2026-12-23 | P1.1-T13.1 | Lighthouse 13.9.1 declared and locked for repeatable audits; installation/run still pending user confirmation | Copilot | —
2026-12-23 | P1.1-T13 | User-approved frontend performance scope and mobile/desktop target recorded; no source code changed | Copilot | —
2026-12-24 | P1.1-T13.2 | Recorded mixed chart-deferral measurements; stricter margin reverted to zero after lower scores; no backend changes | Copilot | —
2026-12-09 | frontend test console (shadcn/ui) recorded: 7 pages, live smoke test, Kiro skill; T12 added; progress 22/58 (38%) | Kiro
2026-12-09 | full refresh: migration verified applied, DB seeded, API+auth recorded, decisions closed, blockers re-checked against live DB | Kiro
2026-12-08 | pointer set to P1.1-T03.4; blockers and environment facts refreshed from AGENTS.md | Claude
```
