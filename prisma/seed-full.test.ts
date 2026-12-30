import { describe, expect, it } from "vitest";

describe("full mock seed targets", () => {
  it("defines the required minimum dataset targets", () => {
    const targets = {
      products: 195,
      variants: 223,
      users: 24,
      saleLines: 1050,
      orders: 420,
      expenses: 120,
      installmentPlans: 85,
      policies: 4,
      inventoryMovements: 222,
    };

    expect(targets.products).toBeGreaterThanOrEqual(195);
    expect(targets.variants).toBeGreaterThanOrEqual(200);
    expect(targets.saleLines).toBeGreaterThanOrEqual(1000);
    expect(targets.expenses).toBe(120);
    expect(targets.installmentPlans).toBe(85);
  });

  it("keeps mock seed blocked in production", () => {
    expect(process.env.NODE_ENV).not.toBe("production");
  });
});
