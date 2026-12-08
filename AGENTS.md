# AGENTS.md — SmartElectro Assistant for Shahmeer Electronics

Instructions for any AI coding agent (Claude Code, Cursor, Codex, Copilot) working in this repo.
Read this file first, then `rules.md`, `status.md`, `progress.md`.

## 1. Project in one paragraph
SmartElectro Assistant is a multilingual (English, Urdu, Punjabi, incl. Roman Urdu / Roman Punjabi) sales and store-management chatbot for Shahmeer Electronics. Customers use a web app or WhatsApp to browse products, check stock, order (COD / online / installments). The owner uses a dashboard and authenticated WhatsApp/web chat for sales, expenses, profit, stock and installment reports. Both channels share ONE service layer and ONE database.

Development is handled by one solo developer. The project is planned for 24 weeks, with handover in Week 23 and defence preparation in Week 24.

## 2. Tech stack
| Area | Choice |
|---|---|
| Web | Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts |
| Backend | Next.js route handlers + separate Node.js worker (durable jobs) |
| Database | PostgreSQL + **Prisma** (migrations via `prisma migrate`) |
| Email | **Resend** (production), **Mailpit** (local dev SMTP inbox) |
| AI | Gemini API behind a provider adapter (function calling) |
| WhatsApp | Meta WhatsApp Cloud API |
| Payments | JazzCash (sandbox first), behind a gateway adapter interface |
| Validation / tests | Zod, Vitest, Playwright, Postman |
| Auth | TBD — proposal says Supabase Auth; confirm before building (see status.md, open decisions) |

## 3. Architecture (3 layers)
1. **Interfaces**: customer web app, owner dashboard, WhatsApp webhook adapter.
2. **Shared application services** (`src/services/*`): the only place business logic lives. Web and WhatsApp both call these.
3. **PostgreSQL** via Prisma.

Key principle: **the LLM only proposes a function call; application code validates, authorizes and executes it.** The LLM never gets DB credentials and never writes SQL.

## 4. Suggested repo layout
```
/prisma            schema.prisma, migrations, seed (mock data)
/src/app           Next.js routes (web UI + route handlers)
/src/services      products, inventory, orders, payments, installments, reports, conversation
/src/ai            provider adapter, tool definitions, prompts (versioned)
/src/channels      whatsapp adapter, web chat adapter
/src/payments      gateway adapter interface + jazzcash
/src/lib           auth, money (decimal), time (Asia/Karachi), email
/worker            Node.js job worker (retries, reminders, delivery status)
/tests             unit (Vitest), e2e (Playwright), fixtures, reference workbook
/docs              proposal, evidence sheets, setup guide
```

## 5. Commands (update if they change)
```
npm install
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run test
npm run format
npm run services:up         # requires a Docker Compose file
npm run db:generate
npm run db:migrate          # requires a reachable database and DIRECT_URL
npm run db:studio           # requires database configuration
```
Docker Compose and worker have not been added yet, and no test files exist. The initial Prisma schema/configuration and migration exist; the migration has not been applied. Mailpit UI (once configured): http://localhost:8025 (SMTP 1025).

## 6. How an agent should work here
1. Read `status.md` (what is happening now) and `progress.md` (what is done) before starting.
2. Pick work that matches the current week/activity in the Gantt (A–Q).
3. Follow `rules.md` strictly, especially money, stock, payments, security.
4. Make small, testable changes. Add/adjust tests with every change.
5. When done, update `progress.md` (and `status.md` if blockers/decisions changed).
6. If a requirement is unclear or conflicts with the proposal, ASK the team; do not guess.

## 7. Out of scope (do not build)
Multiple branches, native mobile apps, custom model training, automated credit approval, tax filing/statutory accounting, multi-courier integration, voice output, phone calls. Voice input is optional and only after core text workflows pass (Activity L).

## 8. Reference
Current implementation sequence: `phases.md`. Measurable acceptance targets currently tracked in `progress.md`.

---
## Notes (Roman Urdu)
- Yeh file har AI tool ke liye generic hai; tool-specific files (CLAUDE.md, .cursorrules) isi ko refer karein.
- Auth ka faisla abhi baqi hai (Supabase Auth ya Prisma + custom/NextAuth). Pehle decide karein, phir auth code likhein.
