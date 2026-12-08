# SmartElectro Assistant

SmartElectro Assistant for Shahmeer Electronics is a multilingual sales and store-management assistant. The project currently has the Next.js starter app and a minimal Prisma setup. Sales, chat, and store-management workflows are not implemented yet.

## Local setup

Requirements: Node.js/npm. Install dependencies and start the web app:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
| `npm run services:up` | Start Docker Compose services (requires a Compose file) |
| `npm run db:generate` | Generate the Prisma client from the current schema |
| `npm run db:migrate` | Run Prisma development migrations (requires PostgreSQL and `DIRECT_URL`) |
| `npm run db:studio` | Open Prisma Studio (requires database configuration) |

The current Prisma schema contains only a basic `User` model, with one initial migration. Prisma loads the database URL from `.env.local` through `prisma.config.ts`. Docker Compose has not been added, so `services:up` is not ready to run. The initial migration has not been applied to a database.

The API route files are placeholders. In particular, `app/api/store/route.ts` is empty and does not provide a working store endpoint.

## Project documentation

- See [AGENTS.md](./AGENTS.md) for project architecture and contributor guidance.
- See [rules.md](./rules.md) for engineering, security, and business rules.
- See [STATUS.md](./STATUS.md) for current decisions and blockers.
- See [progress.md](./progress.md) for activity tracking and the work log.
