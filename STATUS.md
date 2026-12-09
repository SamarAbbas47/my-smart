# status.md — Current Status

_Last updated: 2026-12-09 · Update rules: `AGENTS.md` Section 6.6_

## Current pointer (update on every subtask start/finish)
```
Stage: P1.1 · Task: P1.1-T12 · Subtask: done (test console) · next: T01.3 .env.example + auth env keys · Since: 2026-12-09 · Blocked: NEXT_PUBLIC_SUPABASE_URL/ANON_KEY missing (auth pages untestable live); DIRECT_URL pooler unreachable (P1001)
```
**Last completed (2026-12-09):** shadcn/ui frontend test console — 7 pages wired to all 8 API routes, live smoke test green (health/catalog/products/store return data; inventory/spike/audit correctly 401 unauthenticated). Typecheck + lint clean.
**Next up (in order):** add `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` to `.env.local` → create `.env.example` (P1.1-T01.3) → fix `DIRECT_URL` session pooler (P1001) → add `expenses` model + views to Prisma schema (drift) → P1.1-T02 Mailpit (Docker Compose, email only) → P1.1-T04 money/time helpers + tests → seed script into repo → commit all uncommitted work (backend + frontend).

## Snapshot
| Item | Value |
|---|---|
| Phase | I (Core Conversational Commerce and Store Operations) |
| Current stage | P1.1 Setup and requirements (Weeks 1–2, 08–21 Dec 2026) |
| Current week | Week 1 of 24 |
| Stage progress | 22/58 subtasks ≈ 38% (see `progress.md` Dashboard; includes unplanned tasks T11/T12) |
| Phase I overall | ~2% (weighted rule, AGENTS.md 6.8) |
| Next milestone | MS1 (Week 2): scope and reporting rules agreed; mock data and import fields defined; account setup started |
| Release freeze / Handover | Week 22 end / Week 23 (11–17 May 2027) |
| Developer | 1 (solo): backend + frontend |

## Environment facts (keep in sync with AGENTS.md Section 5)
| Fact | State |
|---|---|
| Next.js 16.5.1 + Tailwind app | exists (`app/`, default home page) |
| Prisma 7.10.1 + `@prisma/adapter-pg` driver adapter | exists (`lib/prisma.ts`, pg Pool) |
| Prisma schema and config | exists — 13 models; **drift**: DB has `expenses` table + `v_stock_status`/`v_stock_summary` views not in schema; planned models Payment, Refund, Expense, Conversation, Message, Job, InstallmentSchedule not yet in schema |
| Database | Supabase PostgreSQL (pooler `aws-0-ap-northeast-2`); transaction pooler (DATABASE_URL) reachable and queryable |
| Initial migration | **applied** — verified 2026-12-09 (all schema tables live in `public`) |
| Seed data | present in DB: 223 variants, 10 categories, 8 brands, 195 products, 420 orders / 1,050 order items, 85 installment plans, 120 expenses (6 months), 222 inventory movements, 8 profiles (2 owner, 6 customer), 4 store policies; **no seed script in repo** |
| Auth guard | `lib/auth-guard.ts` (Supabase SSR, `requireAuth`/`requireRole`/`handleApiError`) — **needs `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` (currently missing)** |
| API routes | 8 exist: health, auth (profiles), catalog, products, inventory, store (policies/orders/installments), audit-events, api-spike — all role-guarded with audit events |
| Frontend | **shadcn/ui test console live**: 7 pages (health, catalog, products-admin, inventory, orders, audit, spike) + new base layout/home; `components/ui/` primitives; `.kiro/skills/shadcn-ui/` Kiro skill. Smoke-tested 2026-12-09 on dev server port 3000 (public routes render/data; guarded routes 401 as designed) |
| Docker Compose (Mailpit) | not added (Postgres no longer needed locally) |
| Worker | not added |
| Test files | none yet (Vitest 3 configured in `package.json`) |
| `.env.example` | missing |
| Git | 4 commits on `master` w/ `origin`; **all API/lib/schema work uncommitted** |

## Blockers
| # | Item | Since | Impact | Owner | Next action |
|---|---|---|---|---|---|
| 1 | `DIRECT_URL` (session pooler, port 5432) unreachable — `prisma migrate status` fails P1001; transaction pooler works | 2026-12-09 | future migrations via CLI | dev | check Supabase project status / pooler host+port in `DIRECT_URL` |
| 2 | `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` missing from `.env.local` though used by `lib/auth-guard.ts` | 2026-12-09 | all authenticated API routes | dev | add both vars (Supabase project settings) |
| 3 | WhatsApp Business / Meta account not requested | 2026-12-08 | P1.2-T02, M5 | dev | P1.1-T10 |
| 4 | JazzCash sandbox access not requested | 2026-12-08 | P1.2-T04, M6 | dev | P1.1-T10 |
| 5 | Real store data format unknown | 2026-12-08 | M3 import, P1.11 | dev | P1.1-T09 |
| 6 | Reporting rules/installment eligibility not confirmed by store | 2026-12-08 | M7, M8 | dev | P1.1-T09 |

## Open decisions
| Decision | Options | Needed by |
|---|---|---|
| Hosting (app, worker) | not decided (database decided: Supabase) | Week 3 |
| Monthly spending ceiling, request limits | not decided | Week 3 |
| Gemini model | after multilingual benchmark | Week 3–9 |
| Weekly hours available | plan needs about 38–40 h/week | Week 1 |

## Decisions made
- Client store: Shahmeer Electronics (Mr. Tayyab Shamsher, Bhagtanwala, Sargodha).
- Stack: Next.js 16, Prisma, PostgreSQL, Mailpit (dev), Resend (prod).
- **Database: Supabase PostgreSQL (region ap-northeast-2) via poolers — decided by implementation 2026-12-09; local Docker Postgres dropped from P1.1-T02.**
- **Authentication: Supabase Auth (`@supabase/ssr` + `profiles` table) — decided by implementation 2026-12-09; open item closed.**
- **Prisma major: 7.10.1 with `@prisma/adapter-pg` driver adapter in `lib/prisma.ts` — open item closed 2026-12-09.**
- **UI library: shadcn/ui (new-york, neutral, Tailwind v4) — decided 2026-12-09; CLI init not usable in this shell, files hand-created from official source.**
- Solo developer plan; module order in `phases.md`; handover Week 23.
- Automated reminders are Phase I; Phase II is voice only.
- Week 1 = 2026-12-08.
- Task-level tracking with update triggers (AGENTS.md Section 6), decided 2026-12-08.

## Deviations from plan
| Date | Deviation | Approved by |
|---|---|---|
| 2026-12-08 | Solo plan: contingency removed, evaluation 1 week, handover Week 23 (original plan: Week 22) | pending supervisor |
| 2026-12-09 | Unplanned early build of full API surface + auth guard + seeded DB (P1.1-T11) instead of staying on T03.4/T04/T05 order | dev (log-only) |
| 2026-12-09 | Unplanned shadcn/ui test console (P1.1-T12) built ahead of T04/T05 to make the backend testable in a browser | dev (log-only) |
| 2026-12-09 | Supabase replaces local Docker Postgres; P1.1-T02 scope reduced to Mailpit only | dev (log-only) |
| 2026-12-09 | Seed data loaded directly into DB without a repo script; P1.1-T06.6 remains open | dev (log-only) |

## Risks (top)
| Risk | Mitigation |
|---|---|
| Single developer, every module on the critical path | Weekly demo, small commits, keep progress current, use cut list early |
| Large body of uncommitted work (all API/lib files) | commit in small slices after typecheck/lint pass |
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
2026-12-09 | frontend test console (shadcn/ui) recorded: 7 pages, live smoke test, Kiro skill; T12 added; progress 22/58 (38%) | Kiro
2026-12-09 | full refresh: migration verified applied, DB seeded, API+auth recorded, decisions closed, blockers re-checked against live DB | Kiro
2026-12-08 | pointer set to P1.1-T03.4; blockers and environment facts refreshed from AGENTS.md | Claude
```
