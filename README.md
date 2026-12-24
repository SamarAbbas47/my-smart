# SmartElectro Assistant

SmartElectro Assistant is the Shahmeer Electronics sales and store-management application. The repository contains a Next.js 16 App Router application, an Auth.js/NextAuth credentials implementation, Prisma 7 against Supabase PostgreSQL, Gemini-backed chat, and a shadcn/ui operational console.

_Documentation status updated: 2026-12-17._

## Local setup

Requirements: Node.js/npm. Install dependencies and start the web app:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Brevo email setup

- Set `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` for the API test route.
- Set `BREVO_SMTP_HOST`, `BREVO_SMTP_PORT`, `BREVO_SMTP_USER`, `BREVO_SMTP_PASS` for SMTP verification emails.
- The test route is `POST /api/send-email` and accepts `{ "email": "recipient@example.com" }`.
- No Docker or Mailpit service is required.

Core environment variables currently used by the app are `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, database/seed variables, Brevo email variables, and `GEMINI_API_KEY`. `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not required by the current credentials-based Auth.js implementation.

## Implemented so far

- **Database:** Supabase-hosted PostgreSQL with Prisma 7 and the `@prisma/adapter-pg` driver adapter.
- **Seeded data:** live mock data includes 223 variants, 195 products, 420 orders, 1,050 order items, 85 installment plans, 120 expenses, 222 inventory movements, profiles and 4 store policies.
- **Schema:** Prisma models cover profiles, verification tokens, categories, brands, products, variants, inventory movements, reservations, audit events, store policies, orders, order items and installment plans.
- **Authentication:** Auth.js v5 credentials provider with bcrypt passwords, email verification, JWT HTTP-only sessions, role checks, rate limiting and sign-in audit events.
- **Email:** Brevo API/SMTP implementation for account verification and email sending.
- **AI chat:** Gemini-backed `/api/chat` with product/catalog context and an AI assistant UI.
- **Commerce:** catalog browsing, product/variant admin, inventory movements and low-stock data, order creation/listing/status updates, checkout UI and installment-plan creation through existing APIs.
- **Frontend:** shadcn/ui and Tailwind v4 pages for health, chat, catalog, products, inventory, orders, staff order verification, audit, API spike and login.
- **API surface:** health, auth, registration, email verification, profiles, chat, catalog, products, inventory, store/orders, audit events, email and API metrics routes.

## Known implementation gaps

- The empty duplicate `app/Home/page.tsx` route was removed; rebuild `.next` before typecheck if a stale validator cache remains.
- No project test files exist outside dependencies.
- No Docker Compose/Mailpit setup or worker process is present; use Brevo for email.
- WhatsApp Cloud API and JazzCash live/sandbox integrations are not implemented.
- The live database has an `expenses` table and stock views that are not fully represented in `prisma/schema.prisma`.
- RTL styling, real CSV import, PDF invoices, email reminders, worker jobs and the full owner analytics module are not complete.
- The direct migration pooler may be unreachable; runtime Prisma queries use `DATABASE_URL`.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run test` | Run Vitest |
| `npm run format` | Format project files with Prettier |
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

Repository seed script, money/time helpers and tests, WhatsApp integration, JazzCash integration, worker/jobs, full role-based customer application, CSV reconciliation, RTL storefront, analytics and deployment evidence.
