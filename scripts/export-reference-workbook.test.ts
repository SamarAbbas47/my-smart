import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { resolve } from "node:path";

describe("reference workbook export", () => {
  it("creates the five required sheets with seeded row counts", async () => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(
      resolve("docs/evidence/reference-workbook.xlsx")
    );

    expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual([
      "Summary",
      "Orders",
      "OrderLines",
      "Expenses",
      "Installments",
    ]);
    expect(workbook.getWorksheet("Orders")?.rowCount).toBe(425);
    expect(workbook.getWorksheet("OrderLines")?.rowCount).toBe(1055);
    expect(workbook.getWorksheet("Expenses")?.rowCount).toBe(241);
    expect(workbook.getWorksheet("Installments")?.rowCount).toBe(86);
  });
});
