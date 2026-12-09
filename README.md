# SmartElectro Assistant

SmartElectro Assistant for Shahmeer Electronics is a multilingual sales and store-management assistant (Phase I: conversational commerce and store operations). The repo currently contains a Next.js 16 App Router project with a Prisma 7 backend against Supabase PostgreSQL and a shadcn/ui frontend test console.

## Local setup

Requirements: Node.js/npm. Install dependencies and start the web app:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Required environment (`.env.local`): `DATABASE_URL` (Supabase transaction pooler), `DIRECT_URL` (session pooler, for migrations), `AUTH_SECRET`, and — **still missing, needed by the auth guard** — `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## What exists (2026-12-09)

- **Database:** Supabase PostgreSQL, migration applied, seeded with mock data (223 variants, 420 orders / 1,050 lines, 85 installment plans, 120 expenses, 8 profiles, 4 store policies).
- **Schema:** 13 Prisma models (profiles, categories, brands, products, variants, inventory_movements, stock_reservations, audit_events, store_policies, orders, order_items, installment_plans). Known drift: the live DB also has an `expenses` table and `v_stock_status` / `v_stock_summary` views that are not in the schema yet.
- **Backend:** `lib/prisma.ts` (Prisma 7 + `@prisma/adapter-pg`), `lib/auth-guard.ts` (Supabase SSR auth, `requireAuth`/`requireRole`), and 8 role-guarded API routes with audit events: `health`, `auth`, `catalog`, `products`, `inventory`, `store`, `audit-events`, `api-spike`.
- **Frontend:** shadcn/ui (new-york/neutral, Tailwind v4) test console — `/` home plus `/health`, `/catalog`, `/products-admin`, `/inventory`, `/orders`, `/audit`, `/spike`. Public routes show data; guarded routes show the API's own 401/403 until Supabase env keys and a session exist.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run test` | Run Vitest (test files have not been added yet) |
| `npm run format` | Format project files with Prettier |
| `npm run services:up` | Start Docker Compose services (Compose file not added yet) |
| `npm run db:generate` | Generate the Prisma client from the current schema |
| `npm run db:migrate` | Run Prisma development migrations (requires reachable `DIRECT_URL`; currently P1001) |
| `npm run db:studio` | Open Prisma Studio |

## Project documentation

- See [AGENTS.md](./AGENTS.md) for project architecture and contributor guidance.
- See [phases.md](./phases.md) for the 24-week plan and cut list.
- See [rules.md](./rules.md) for engineering, security, and business rules.
- See [status.md](./status.md) for current decisions and blockers.
- See [progress.md](./progress.md) for task/subtask tracking and the work log.
- Frontend conventions: `.kiro/skills/shadcn-ui/SKILL.md`.

## Not implemented yet

Docker Compose (Mailpit), email wrapper, worker, WhatsApp/Gemini/JazzCash integrations, real auth flows (env keys missing), Vitest tests, seed script in repo, RTL/Urdu styles, and the customer-facing store front.
