import ExcelJS from "exceljs";
import dotenv from "dotenv";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

dotenv.config({ path: ".env.local" });
dotenv.config();

function addSheet(workbook, name, columns, rows) {
  const sheet = workbook.addWorksheet(name);
  sheet.columns = columns;
  sheet.addRows(rows);
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFDBEAFE" },
  };
  sheet.autoFilter = {
    from: "A1",
    to: `${String.fromCharCode(64 + columns.length)}${rows.length + 1}`,
  };
  return sheet;
}

async function exportReferenceWorkbook(outputPath) {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const [orders, orderLines, installments, expenseRows] = await Promise.all([
      prisma.orders.findMany({
        orderBy: { created_at: "asc" },
        select: {
          id: true,
          order_number: true,
          customer_name: true,
          channel: true,
          payment_method: true,
          status: true,
          total_amount: true,
          created_at: true,
        },
      }),
      prisma.order_items.findMany({
        orderBy: { created_at: "asc" },
        select: {
          order_id: true,
          variant_id: true,
          quantity: true,
          unit_price: true,
          unit_cost: true,
          line_total: true,
        },
      }),
      prisma.installment_plans.findMany({
        orderBy: { created_at: "asc" },
        select: {
          id: true,
          order_id: true,
          customer_name: true,
          total_payable: true,
          down_payment: true,
          monthly_installment: true,
          tenure_months: true,
          installments_paid: true,
          next_due_date: true,
          status: true,
        },
      }),
      prisma.$queryRaw`
        SELECT id, category, title, amount, expense_date, notes
        FROM expenses
        ORDER BY expense_date ASC
      `,
    ]);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "SmartElectro Assistant";
    workbook.created = new Date();
    workbook.properties.title = "SmartElectro Reference Workbook";

    const summarySheet = addSheet(
      workbook,
      "Summary",
      [
        { header: "Metric", key: "metric", width: 28 },
        { header: "Value", key: "value", width: 18 },
      ],
      [
        { metric: "Period", value: "All seeded records" },
        { metric: "Timezone", value: "Asia/Karachi" },
        { metric: "Orders", value: orders.length },
        { metric: "Order lines", value: orderLines.length },
        { metric: "Expenses", value: expenseRows.length },
        { metric: "Installment plans", value: installments.length },
        { metric: "Net sales", value: 0 },
        { metric: "COGS", value: 0 },
        { metric: "Gross profit", value: 0 },
        { metric: "Total expenses", value: 0 },
        { metric: "Net profit", value: 0 },
        { metric: "Outstanding receivable", value: 0 },
      ]
    );
    summarySheet.getCell("B8").value = {
      formula: 'SUMIFS(Orders!G:G,Orders!F:F,"<>cancelled",Orders!F:F,"<>returned")',
    };
    summarySheet.getCell("B9").value = {
      formula: 'SUMPRODUCT((OrderLines!G2:G1048576<>"cancelled")*(OrderLines!G2:G1048576<>"returned")*OrderLines!C2:C1048576*OrderLines!E2:E1048576)',
    };
    summarySheet.getCell("B10").value = { formula: "B8-B9" };
    summarySheet.getCell("B11").value = { formula: "SUM(Expenses!D2:D1048576)" };
    summarySheet.getCell("B12").value = { formula: "B10-B11" };
    summarySheet.getCell("B13").value = {
      formula: "SUM(Installments!D2:D1048576)-SUM(Installments!E2:E1048576)-SUMPRODUCT(Installments!F2:F1048576,Installments!H2:H1048576)",
    };
    summarySheet.getColumn("B").numFmt = '"PKR" #,##0.00';

    addSheet(
      workbook,
      "Orders",
      [
        { header: "Order ID", key: "id", width: 38 },
        { header: "Order Number", key: "order_number", width: 18 },
        { header: "Customer", key: "customer_name", width: 24 },
        { header: "Channel", key: "channel", width: 12 },
        { header: "Payment Method", key: "payment_method", width: 16 },
        { header: "Status", key: "status", width: 14 },
        { header: "Total Amount", key: "total_amount", width: 16 },
        { header: "Created At", key: "created_at", width: 24 },
      ],
      orders.map((row) => ({
        ...row,
        total_amount: Number(row.total_amount),
        created_at: row.created_at ?? null,
      }))
    );

    addSheet(
      workbook,
      "OrderLines",
      [
        { header: "Order ID", key: "order_id", width: 38 },
        { header: "Variant ID", key: "variant_id", width: 38 },
        { header: "Quantity", key: "quantity", width: 12 },
        { header: "Unit Price", key: "unit_price", width: 16 },
        { header: "Unit Cost", key: "unit_cost", width: 16 },
        { header: "Line Total", key: "line_total", width: 16 },
        { header: "Order Status", key: "order_status", width: 16 },
      ],
      orderLines.map((row) => {
        const order = orders.find((candidate) => candidate.id === row.order_id);
        return {
          ...row,
          unit_price: Number(row.unit_price),
          unit_cost: row.unit_cost ? Number(row.unit_cost) : 0,
          line_total: Number(row.line_total),
          order_status: order?.status ?? "",
        };
      })
    );

    addSheet(
      workbook,
      "Expenses",
      [
        { header: "Expense ID", key: "id", width: 38 },
        { header: "Category", key: "category", width: 18 },
        { header: "Title", key: "title", width: 32 },
        { header: "Amount", key: "amount", width: 16 },
        { header: "Expense Date", key: "expense_date", width: 24 },
        { header: "Notes", key: "notes", width: 40 },
      ],
      expenseRows.map((row) => ({
        ...row,
        amount: Number(row.amount),
      }))
    );

    addSheet(
      workbook,
      "Installments",
      [
        { header: "Plan ID", key: "id", width: 38 },
        { header: "Order ID", key: "order_id", width: 38 },
        { header: "Customer", key: "customer_name", width: 24 },
        { header: "Total Payable", key: "total_payable", width: 16 },
        { header: "Down Payment", key: "down_payment", width: 16 },
        { header: "Monthly Installment", key: "monthly_installment", width: 20 },
        { header: "Tenure Months", key: "tenure_months", width: 16 },
        { header: "Installments Paid", key: "installments_paid", width: 18 },
        { header: "Next Due Date", key: "next_due_date", width: 24 },
        { header: "Status", key: "status", width: 14 },
      ],
      installments.map((row) => ({
        ...row,
        total_payable: Number(row.total_payable),
        down_payment: Number(row.down_payment),
        monthly_installment: Number(row.monthly_installment),
      }))
    );

    await mkdir(dirname(outputPath), { recursive: true });
    await workbook.xlsx.writeFile(outputPath);

    return {
      path: outputPath,
      orders: orders.length,
      orderLines: orderLines.length,
      expenses: expenseRows.length,
      installments: installments.length,
    };
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

export { exportReferenceWorkbook };

if (process.argv[1] && resolve(process.argv[1]).endsWith("export-reference-workbook.mjs")) {
  const outputPath = resolve(
    process.env.REFERENCE_WORKBOOK_PATH ??
      "docs/evidence/reference-workbook.xlsx"
  );
  exportReferenceWorkbook(outputPath)
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
