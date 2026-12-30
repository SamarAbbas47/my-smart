# Store Policies and Product Alias Verification

- Date: 2026-12-30
- Live `store_policies` rows: 4
- Live alias table/model before reconciliation: none found in the Prisma schema
- Existing policy API: `app/api/store/route.ts`
- Catalog search: `app/api/catalog/route.ts`

## Changes

- Added `product_aliases` to the Prisma schema.
- Added migration `20261230152000_add_product_aliases`.
- Added catalog alias lookup for English, Urdu, Roman Urdu, Punjabi, Roman Punjabi and Unicode-normalized searches.
- Existing policies, orders, installment, inventory and dashboard graphs were not changed or removed.

## Status

- Store-policy data is live.
- Alias storage and search support is implemented.
- The migration is committed but not applied because the existing `DIRECT_URL` migration endpoint remains unreachable.
- Store-specific alias values still require the owner/store meeting and data confirmation.

Credentials and database connection values are not recorded.
