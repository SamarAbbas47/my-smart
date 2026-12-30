# Stock and Sale-Line Verification

- Date: 2026-12-30
- Environment: Supabase transaction pooler
- Orders: 4
- Order items / sale lines: 4
- Costed sale lines: 4
- Inventory movements: 225
- Movements with unit cost: 225
- Variants: 303
- Inventory movement net quantity: 12861

## Reconciliation

- Every live order item has a `unit_price` and `unit_cost` snapshot.
- Every live inventory movement has a unit cost.
- Counts differ from earlier 2026-12-24 tracking because the live database now contains 4 orders and 4 order items.
- Existing order, inventory and dashboard graph components were not changed or removed.

Credentials and database connection values are not recorded.
