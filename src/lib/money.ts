import { Prisma } from "@prisma/client";

export type MoneyInput = Prisma.Decimal | number | string | bigint;

export function toDecimal(value: MoneyInput): Prisma.Decimal {
  return value instanceof Prisma.Decimal
    ? value
    : new Prisma.Decimal(value.toString());
}

export function roundMoney(value: MoneyInput): Prisma.Decimal {
  return toDecimal(value).toDecimalPlaces(
    2,
    Prisma.Decimal.ROUND_HALF_UP
  );
}

export function formatPkr(value: MoneyInput): string {
  const amount = roundMoney(value).toFixed(2);
  return `PKR ${amount}`;
}

export function splitInstallment(
  total: MoneyInput,
  count: number,
  deposit: MoneyInput = 0
): {
  deposit: Prisma.Decimal;
  installments: Prisma.Decimal[];
} {
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError("Installment count must be a positive integer");
  }

  const totalDecimal = roundMoney(total);
  const depositDecimal = roundMoney(deposit);
  if (depositDecimal.isNegative()) {
    throw new RangeError("Deposit cannot be negative");
  }
  if (totalDecimal.isNegative()) {
    throw new RangeError("Total cannot be negative");
  }
  if (depositDecimal.gt(totalDecimal)) {
    throw new RangeError("Deposit cannot exceed total");
  }

  const remaining = totalDecimal.minus(depositDecimal);
  const base = remaining.div(count).toDecimalPlaces(
    2,
    Prisma.Decimal.ROUND_HALF_UP
  );
  const installments = Array.from({ length: count }, () => base);

  if (count > 0) {
    const allocated = base.mul(count);
    const difference = remaining.minus(allocated);
    installments[count - 1] = roundMoney(
      installments[count - 1].plus(difference)
    );
  }

  return {
    deposit: depositDecimal,
    installments,
  };
}

export function weightedAverageCost(
  existingQuantity: number,
  existingAverageCost: MoneyInput,
  receivedQuantity: number,
  receivedUnitCost: MoneyInput
): Prisma.Decimal {
  if (existingQuantity < 0 || receivedQuantity < 0) {
    throw new RangeError("Quantities cannot be negative");
  }

  const existing = toDecimal(existingAverageCost);
  const received = toDecimal(receivedUnitCost);
  if (existing.isNegative() || received.isNegative()) {
    throw new RangeError("Costs cannot be negative");
  }

  const totalQuantity = existingQuantity + receivedQuantity;
  if (totalQuantity === 0) {
    return new Prisma.Decimal("0");
  }

  return roundMoney(
    existing
      .mul(existingQuantity)
      .plus(received.mul(receivedQuantity))
      .div(totalQuantity)
  );
}
