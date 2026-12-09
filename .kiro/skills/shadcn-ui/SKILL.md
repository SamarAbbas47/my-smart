---
name: shadcn-ui
description: Use shadcn/ui components when building or changing any frontend page in this project (Next.js App Router + Tailwind v4). Covers where components live, how to add new ones, and project conventions.
---

# shadcn/ui in my-smart

This project uses **shadcn/ui (new-york style, neutral base, Tailwind v4)** for all frontend UI.

## Facts

- `components.json` at repo root configures the CLI: aliases `@/components`, `@/lib/utils`, `@/components/ui`.
- UI primitives live in `components/ui/` (button, card, input, badge, table, label, select).
- `cn()` helper is `lib/utils.ts` (clsx + tailwind-merge) — always use it for class merging.
- Theme tokens (CSS variables, light+dark) are in `app/globals.css` under `:root` / `.dark`.
- Deps installed: `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`, `@radix-ui/react-slot`.

## Adding a component

Preferred: `npx shadcn@latest add <component>` (reads `components.json`). Note: `init` was done by hand, and `init -b neutral` is invalid on current CLI (base ≠ base-color); do not re-run init.

If the CLI is unavailable in this environment, copy the component source from https://ui.shadcn.com/docs/components into `components/ui/` — that is how the current set was created. Keep the `data-slot` attributes and `cn()` usage intact.

## Conventions in this repo

- Pages are client components under `app/<route>/page.tsx`, fetching JSON from `app/api/*` via `lib/api-client.ts` (`api()` + `formatPkr()` + `unauthorizedHint()`).
- Auth-required pages must render the API's own 401/403 error with `unauthorizedHint()` text — do not hide role failures.
- `components/ui/select.tsx` is a **native select** styled like shadcn (no Radix Select dependency) — use it for simple dropdowns; switch to the real Radix `select` component only if features like portals/search are needed.
- Icons: `lucide-react` only.
- Do not import `@/components/ui` barrel-style; import the component file directly.

## Related docs

- Existing usage examples: `app/catalog/page.tsx`, `app/inventory/page.tsx`, `app/orders/page.tsx`.
