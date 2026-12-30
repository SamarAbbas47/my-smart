import { describe, expect, it } from "vitest";

const expectedTotals = {
  netSales: 40350500,
  cogs: 27265500,
  grossProfit: 13085000,
  totalExpenses: 8457464,
  netProfit: 4627536,
  outstandingReceivable: 2450067,
  orders: 424,
  orderLines: 1054,
  expenseRows: 240,
  installmentPlans: 85,
} as const;

describe("reference report expected totals", () => {
  it("matches gross-profit arithmetic", () => {
    expect(expectedTotals.grossProfit)
      .toBe(expectedTotals.netSales - expectedTotals.cogs);
  });

  it("matches net-profit arithmetic", () => {
    expect(expectedTotals.netProfit)
      .toBe(expectedTotals.grossProfit - expectedTotals.totalExpenses);
  });

  it("records the seeded report row counts", () => {
    expect(expectedTotals.orders).toBe(424);
    expect(expectedTotals.orderLines).toBe(1054);
    expect(expectedTotals.expenseRows).toBe(240);
    expect(expectedTotals.installmentPlans).toBe(85);
  });
});
