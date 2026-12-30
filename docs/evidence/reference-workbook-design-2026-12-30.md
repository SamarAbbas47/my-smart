# Reference Workbook Design

- Date: 2026-12-30
- Format: Excel `.xlsx`
- Workbook purpose: Independent oracle for report and analytics test totals
- Currency: PKR
- Time zone: Asia/Karachi

## Sheets

1. `Summary`
   - net sales
   - cost of goods sold
   - gross profit
   - gross margin
   - expenses
   - net profit
   - outstanding receivable
   - period
   - last updated

2. `Orders`
   - order ID and number
   - customer
   - channel
   - payment method
   - status
   - order date
   - total amount

3. `OrderLines`
   - order ID
   - variant ID and SKU
   - quantity
   - unit price snapshot
   - unit cost snapshot
   - line total

4. `Expenses`
   - expense ID
   - category
   - title
   - amount
   - expense date
   - notes

5. `Installments`
   - plan ID
   - order ID
   - customer
   - total payable
   - down payment
   - monthly installment
   - tenure
   - paid count
   - next due date
   - status

Existing dashboard/order/inventory graphs and UI are unchanged.

## Export verification

- Date: 2026-12-30
- Command: `npm run reference:workbook`
- File: `docs/evidence/reference-workbook.xlsx`
- Exported rows: 424 orders, 1054 order lines, 240 expenses, 85 installment plans
- Sheets: Summary, Orders, OrderLines, Expenses, Installments

## Summary formulas

- Net sales: fulfilled/non-cancelled/non-returned order totals.
- COGS: order-line quantity multiplied by unit cost, excluding cancelled or returned orders.
- Gross profit: net sales minus COGS.
- Total expenses: sum of the Expenses sheet.
- Net profit: gross profit minus total expenses.
- Outstanding receivable: total payable minus down payment minus paid monthly installments.

## Expected totals oracle

- Net sales: `PKR 40,350,500`
- COGS: `PKR 27,265,500`
- Gross profit: `PKR 13,085,000`
- Total expenses: `PKR 8,457,464`
- Net profit: `PKR 4,627,536`
- Outstanding receivable: `PKR 2,450,067`
- Orders: `424`
- Order lines: `1054`
- Expense rows: `240`
- Installment plans: `85`

Calculation rules:

- Net sales excludes statuses `cancelled` and `returned`.
- COGS uses order-line quantity multiplied by unit-cost snapshot and excludes cancelled/returned orders.
- Net profit equals gross profit minus recorded expenses.
- Outstanding receivable excludes paid monthly collections and deposits.

Existing dashboard/order/inventory graphs and UI are unchanged.
