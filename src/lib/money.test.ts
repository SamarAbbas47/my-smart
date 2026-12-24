import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import {
  formatPkr,
  roundMoney,
  splitInstallment,
  weightedAverageCost,
} from "./money";

describe("money helpers", () => {
  it("does not introduce float rounding errors", () => {
    expect(roundMoney("1.005").toString()).toBe("1.01");
    expect(roundMoney(10.125).toString()).toBe("10.13");
  });

  it("formats PKR with two decimal places", () => {
    expect(formatPkr("1250.5")).toBe("PKR 1250.50");
  });

  it("splits an installment total exactly and applies rounding to the last amount", () => {
    const result = splitInstallment("100.00", 3, "10");

    expect(result.deposit.toFixed(2)).toBe("10.00");
    expect(result.installments.map((amount) => amount.toFixed(2))).toEqual([
      "30.00",
      "30.00",
      "30.00",
    ]);
    expect(
      result.deposit
        .plus(result.installments.reduce(
          (sum, amount) => sum.plus(amount),
          new Prisma.Decimal("0")
        ))
        .toFixed(2)
    ).toBe("100.00");
  });

  it("moves the rounding difference to the last installment", () => {
    const result = splitInstallment("100.00", 6);

    expect(result.installments.map((amount) => amount.toString())).toEqual([
      "16.67",
      "16.67",
      "16.67",
      "16.67",
      "16.67",
      "16.65",
    ]);
  });

  it("calculates moving weighted average cost", () => {
    const cost = weightedAverageCost(10, "100.00", 5, "130.00");

    expect(cost.toFixed(2)).toBe("110.00");
  });

  it("rejects invalid installment counts and negative inputs", () => {
    expect(() => splitInstallment("100", 0)).toThrow(RangeError);
    expect(() => splitInstallment("-1", 2)).toThrow(RangeError);
    expect(() =>
      weightedAverageCost(-1, "100", 5, "130")
    ).toThrow(RangeError);
  });
});
