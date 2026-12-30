# AGENTS.md — SmartElectro Assistant for Shahmeer Electronics

Instructions for any AI coding agent (Claude Code, Cursor, Codex, Copilot) working in this repo.
**Read order:** this file → `rules.md` → `phases.md` → `status.md` → `progress.md`. Do not write code before you have read all five.

## 1. Project in one paragraph
SmartElectro Assistant is a multilingual (English, Urdu, Punjabi, incl. Roman Urdu / Roman Punjabi) sales and store-management chatbot for Shahmeer Electronics (Phero Mor, Bhagtanwala, Sargodha; owner Mr. Tayyab Shamsher). Customers use a web app or WhatsApp to browse products, check stock, and order (COD / online / installments). The owner uses a dashboard and authenticated WhatsApp/web chat for sales, expenses, profit, stock and installment reports. Both channels share ONE service layer and ONE database.

Development is handled by **one solo developer**. 24 weeks from 2026-12-08: handover Week 23, defence preparation Week 24.

## 2. Tech stack
| Area | Choice |
|---|---|
| Web | Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts |
| Backend | Next.js route handlers + separate Node.js worker (durable jobs in a PostgreSQL `Job` table, `FOR UPDATE SKIP LOCKED`) |
| Database | PostgreSQL + Prisma (migrations via `prisma migrate`) |
| Email | Brevo API/SMTP (implemented) |
| AI | Gemini API behind a provider adapter (function calling) |
| WhatsApp | Meta WhatsApp Cloud API |
| Payments | JazzCash (sandbox first), behind a gateway adapter interface |
| Validation / tests | Zod, Vitest, Playwright, Postman |
| Auth | Auth.js v5 credentials + Prisma `profiles` + bcrypt + JWT sessions — implemented |

**Version policy:** use the versions already in `package.json`. Do not upgrade a major version (Next.js, Prisma, React, Tailwind, Vitest) without asking, and if you do, record it in `status.md` decisions.

## 3. Architecture (3 layers)
1. **Interfaces:** customer web app, owner dashboard, WhatsApp webhook adapter.
2. **Shared application services** (`src/services/*`): the only place business logic lives. Web and WhatsApp both call these.
3. **PostgreSQL via Prisma.**

Key principle: the LLM only proposes a function call; application code validates (Zod), authorizes (role/record) and executes it. The LLM never gets DB credentials and never writes SQL.

## 4. Repo layout
```
/prisma            schema.prisma, migrations, seed (mock data)
/src/app           Next.js routes (web UI + route handlers) — thin
/src/services      products, inventory, orders, payments, installments, reports, conversation
/src/ai            provider adapter, tool definitions, prompts (versioned)
/src/channels      whatsapp adapter, web chat adapter
/src/payments      gateway adapter interface + jazzcash
/src/lib           auth, money (decimal), time (Asia/Karachi), email, env
/worker            Node.js job worker (retries, reminders, delivery status)
/tests             unit (Vitest), e2e (Playwright), fixtures, reference workbook
/docs              proposal, evidence sheets (docs/evidence/), setup guide
```
Routes and UI never contain business logic; they call `src/services`.

## 5. Commands and current state
```
npm install
npm run dev | build | start | lint | typecheck | test | format
npm run db:generate
npm run db:migrate         # requires a reachable database and DIRECT_URL
npm run db:studio
```
**Current state snapshot (2026-12-30):** Supabase PostgreSQL is live through `DATABASE_URL`; `DIRECT_URL` migration access is currently unreachable (P1001). Migration and seeded mock data exist; live reconciliation on 2026-12-30 found 303 variants, 4 orders, 4 order items, 225 inventory movements, 0 installment plans, 120 expenses, 8 profiles and 4 policies. Prisma 7 uses `@prisma/adapter-pg` and has 13 models; live `expenses` plus `v_stock_status`/`v_stock_summary` still need schema reconciliation. Auth.js v5 credentials, bcrypt registration/verification, JWT sessions, role guards and 13 API route modules are implemented. Brevo API/SMTP email integration is implemented. shadcn/ui and Tailwind pages cover health, chat, catalog, products, inventory, orders, staff verification, audit and spike, plus login/checkout. Docker Compose and Mailpit are removed; PostgreSQL remains hosted on Supabase. A deterministic mock user seed exists in `prisma/seed-users.mjs`; `product_aliases` schema/migration and catalog alias lookup also exist. No worker, full multi-entity seed script or reference workbook exists. The duplicate empty `app/Home/page.tsx` route was removed; inventory page lint passes.
When any of these facts change, edit this paragraph in the same commit.

---

## 6. Working protocol (mandatory)

### 6.1 Work hierarchy and IDs
```
Phase I  →  Stage / milestone  →  Task  →  Subtask
            P1.1, P1.2, M2…M8,    P1.1-T03   P1.1-T03.4
            P1.11–P1.14
```
- **Stage** = a block in `phases.md` (setup stage, module, or closing stage) with an exit criterion.
- **Task** = one deliverable inside a stage, tagged **BE** (backend), **FE** (frontend) or **REQ** (requirements/admin work).
- **Subtask** = smallest unit, about 1–4 hours, one verifiable result.
- Every piece of work must belong to a task ID in `progress.md`. If it does not, add the task first (and say why in `status.md`).

### 6.2 Before starting any session
1. Read `status.md`: take the **Current pointer**, blockers and open decisions.
2. Read the stage block in `progress.md` for the current stage.
3. Read the matching rules in `rules.md` (section 7 below tells you which).
4. Run `git status`, `npm run test`, `npm run lint`, `npm run typecheck`. If something is already failing, record it in `status.md` before touching new work.
5. Work only on the task named in the Current pointer. If you want a different task, change the pointer first and say why.

### 6.3 Stage kickoff (first action when a stage starts)
Before writing code for a stage whose tasks have no subtasks yet:
1. In `progress.md`, expand **every task** of the stage into subtasks (`<STAGE>-Tnn.k`), each with a concrete, checkable wording.
2. For each task, add one line: `Done when:` (observable result) and `Tests:` (which Vitest/Playwright/manual checks prove it).
3. List dependencies on other tasks or external accounts.
4. Set the stage status to 🟨 in the Dashboard, set `Started:` on the first task, and update `status.md` Current pointer.
Do not start coding until this expansion is committed.

### 6.4 While working
- One subtask at a time. Make small, testable changes. Add or adjust tests in the same change.
- Commit at the end of every subtask (see 6.10). Do not batch several subtasks into one commit.
- If a subtask turns out to be bigger than about 4 hours, split it into new subtasks (`.k` numbers continue, never reuse numbers).
- Never edit a ✅ item silently. If a finished item must be reopened, set it back to 🟨/⬜ and log why.

### 6.5 Definition of Done
| Level | Done only when ALL of these are true |
|---|---|
| **Subtask** | Code/doc written; relevant tests added and passing; `npm run lint` and `npm run typecheck` pass; no secrets committed; committed with the subtask ID |
| **Task** | All subtasks ticked; its `Done when:` condition demonstrated; `Evidence:` filled (commit hash, test name or screenshot path in `docs/evidence/`); rules in `rules.md` for this area checked |
| **Stage / milestone** | All tasks ✅; stage exit criterion met and demonstrated; full `npm run test` green; Dashboard row, milestone row and weekly log updated; `status.md` snapshot refreshed |
| **Phase I** | All stages ✅ (or dropped with reason); acceptance targets measured on the frozen build; handover pack delivered (see `phases.md` Section 10) |

### 6.6 Update triggers: what to update, and when
| Event | `progress.md` | `status.md` |
|---|---|---|
| **Subtask starts** | Set task status 🟨; set `Started:` date if first subtask | Update **Current pointer** to this subtask |
| **Subtask done** | Tick `[x]`; recompute task and stage % (6.8); add one line to Update log | Move pointer to next subtask; update "Last completed" |
| **Task done** | Task status ✅, fill `Done:`, `Commit / PR:`, `Evidence:`; update Dashboard counts | Update "Last completed"; set "Next up" |
| **Stage / milestone done** | Stage ✅; Milestone row ✅ with date and evidence; weekly log entry; Dashboard row | Refresh Snapshot (stage, week, % overall); clear resolved blockers; set next stage as current |
| **Blocker appears or clears** | Set affected task ⏸ (or back to 🟨) | Add/remove row in Blockers with date, impact, owner, next action |
| **Decision made** (tool, library, rule) | Log line in Update log | Move item from Open decisions to Decisions made, with date and reason |
| **Scope or schedule change** | Add/drop tasks (❌ with reason) | Record in "Deviations" with date and approval |
| **Test or acceptance result** | Fill Acceptance targets row + evidence file path | Note failures against the requirement ID |
| **End of each work week** | Weekly log entry (what was done, what slipped, hours) | Re-check Snapshot and risks |
| **Environment fact changes** (Compose added, migration applied, tests exist) | — | Also edit the "Current state snapshot" in `AGENTS.md` Section 5 |

Rule of thumb: **if you finished or changed something that the next person would need to know, both files change in the same commit as the work.** A task is not finished until the files are updated.

### 6.7 Exact formats
**Subtask line (progress.md):**
```
- [x] P1.1-T04.2 `src/lib/time.ts` Karachi day/month boundaries — done 2026-12-09, abc1234
```
**Task header:**
```
### P1.1-T04 [BE] Money as Decimal; UTC timestamps; Asia/Karachi helpers
**Status:** ✅ · **Started:** 2026-12-09 · **Done:** 2026-12-09 · **Commit / PR:** abc1234..def5678 · **Evidence:** `src/lib/money.test.ts`, `src/lib/time.test.ts` (6 tests green)
```
**Update log line:**
```
2026-12-09 17:40 | P1.1-T04.5 | npm run test green with money and time tests | dev | def5678
```
**status.md Current pointer:**
```
Stage: P1.1 · Task: P1.1-T02 · Subtask: P1.1-T02.3 (Brevo test email) · Since: 2026-12-24 · Blocked: no code blocker
```
Use dates in `YYYY-MM-DD` (Asia/Karachi). Never write a percentage you did not compute.

### 6.8 Percentage rules
- Task % = ticked subtasks ÷ total subtasks of that task.
- Stage % = ticked subtasks ÷ total subtasks in the stage. If the stage is not yet expanded, use ticked tasks ÷ total tasks.
- Phase I overall % = average of stage %, weighted by planned weeks (P1.1 = 2, P1.2 = 1, M2 = 1, M3 = 2, M1 = 2, M4 = 3, M5 = 2, M6 = 3, M7 = 2, M8 = 2, P1.11 = 1, P1.12 = 1, P1.13 = 1; P1.14 is not counted).
- Dropped (❌) subtasks are removed from both numerator and denominator, with the reason logged.

### 6.9 Blockers, deviations, unclear requirements
- Blocked on an account, key, data or decision: mark ⏸, add to `status.md` Blockers, then continue with another unblocked task in the same stage if one exists.
- Requirement unclear, or it conflicts with the proposal/SRS/BRD: **stop and ask**; do not guess. Record the question in `status.md` Open decisions.
- Behind schedule: apply the cut list in `phases.md` Section 9 in order; never cut orders, stock reservation, payment verification, role access, core reports or installments.

### 6.10 Git, commits, pull requests
- One subtask → one commit (or one small PR). Branch name: `feat/P1.1-T04-time-helpers`.
- Commit message: `type(ID): summary`, e.g. `feat(P1.1-T04.2): add Karachi day boundaries`. Types: `feat`, `fix`, `test`, `docs`, `chore`, `refactor`.
- The commit that finishes a subtask includes the `progress.md` and `status.md` edits.
- Never commit `.env*` (except `.env.example` without values), keys, tokens, real customer data.

### 6.11 Never do this
- Mark ✅ without passing tests and evidence, or tick a subtask you did not do.
- Skip the stage kickoff expansion (6.3).
- Put business logic in route handlers, React components or the LLM prompt.
- Use JS floats for money; skip Zod validation; call the LLM with DB credentials.
- Mix mock and real data; use live credentials in dev/test.
- Add features outside the current stage, or any item in Section 8, without a decision logged.

---

## 7. Module guardrails (what is specific to each stage)
| Stage | Code lives in | Must follow (`rules.md`) | Minimum tests before ✅ |
|---|---|---|---|
| P1.1 Setup | repo root, `prisma/`, `src/lib/` | A, B, F6, H | money and time unit tests; `db:seed` counts; Brevo accepts test email |
| P1.2 Integration checks | `src/app/api/*`, `src/ai/`, `src/payments/` | D, E, F | one end-to-end check per integration, recorded in `docs/evidence/` |
| M2 Auth and roles | `src/lib/auth`, `src/services/users` | F (all) | role/record-access tests (start the 40-test set); unverified email cannot sign in |
| M3 Product and inventory | `src/services/products`, `src/services/inventory`, `prisma/` | B, C, G | ledger math; import validation (duplicate SKU, bad qty); snapshot not changed by later price edit |
| M1 Web app | `src/app/(shop)`, `src/services/catalog` | A, F, RTL | Playwright: browse, filter, reach checkout summary on mobile and desktop widths |
| M4 Conversation | `src/ai/`, `src/services/conversation` | E (all), F9 | ambiguous product asks; missing data never invented; tool args rejected when invalid; per-form language test set |
| M5 WhatsApp | `src/channels/whatsapp`, `worker/` | E, F5 | signature check; duplicate message ID ignored; account link/revoke; outbound retry |
| M6 Orders and payments | `src/services/orders`, `src/services/payments`, `src/payments/jazzcash` | B, C, D (all) | last-unit race = one winner; duplicate callback = one payment; refund linked to sale; reservation expiry |
| M7 Installments | `src/services/installments`, `worker/` | B6, F, E | schedule sums to total; two-month collection; reminder job sent once; docs private |
| M8 Analytics | `src/services/reports`, `src/app/(owner)` | B (all), F2 | totals equal reference workbook on test datasets; Karachi boundaries; same query for dashboard and chat |
| P1.11 Integration and import | `scripts/`, `src/services/import` | G, F | reconciliation report; end-to-end on both channels |
| P1.12 Evaluation | `tests/`, `docs/evidence/` | I (all) | every acceptance target measured and filed |
| P1.13 Freeze and handover | whole repo | J | no new features; handover pack checklist complete |

## 8. Out of scope (do not build)
Multiple branches, native mobile apps, custom model training, automated credit approval, tax filing/statutory accounting, multi-courier integration, voice output, phone calls. Voice input (Phase II) only after core text workflows pass (Activity L).

## 9. Reference
Implementation sequence and weeks: `phases.md`. Task-level tracking and acceptance targets: `progress.md`. Current focus, blockers, decisions: `status.md`. Source of truth for scope: SRS/BRD/PRD in `docs/`.

---
## Notes (Roman Urdu)
- Section 6.6 table sab se zaroori hai: har subtask, task ya milestone ke baad `progress.md` aur `status.md` usi commit mein update hon.
- Naya stage shuru karne se pehle uske tasks ko subtasks mein tor lein (6.3), phir code likhein.
- Auth implementation now uses Auth.js v5 credentials with Prisma profiles, bcrypt and JWT sessions; keep that architecture unless a logged ADR changes it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
