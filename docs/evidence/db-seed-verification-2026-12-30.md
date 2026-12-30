# Full Database Seed Verification

- Date: 2026-12-30
- Command: `npm run db:seed`
- Environment: test/dev environment guard with Supabase DATABASE_URL
- Production guard: verified

## Printed counts

- Profiles: 24
- Categories: 20
- Brands: 16
- Products: 392
- Variants: 526
- Inventory movements: 447
- Orders: 424
- Order items / sale lines: 1054
- Installment plans: 85
- Expenses: 240

## Reconciliation

- Existing live records were preserved and deterministic mock records were added.
- Required targets are met: at least 200 variants and at least 1000 sale lines.
- The full seed is repeatable because fixed IDs, SKUs, order numbers and other natural keys are reused.
- Existing order, inventory, expense, installment and dashboard graph components were not removed or recreated.

Credentials and database connection values are not recorded.
