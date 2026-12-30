import { describe, expect, it } from "vitest";
import {
  clampPage,
  getAdjacentPage,
  getPaginationItems,
} from "./pagination";

describe("pagination", () => {
  it("keeps the effective page inside the current page range", () => {
    expect(clampPage(8, 2)).toBe(2);
    expect(clampPage(0, 2)).toBe(1);
    expect(clampPage(4, 0)).toBe(1);
    expect(clampPage(Number.NaN, 4)).toBe(1);
  });

  it("navigates from the clamped page when the stored page is stale", () => {
    expect(getAdjacentPage(8, 2, -1)).toBe(1);
    expect(getAdjacentPage(8, 2, 1)).toBe(2);
  });

  it("does not navigate outside the first or last page", () => {
    expect(getAdjacentPage(1, 2, -1)).toBe(1);
    expect(getAdjacentPage(2, 2, 1)).toBe(2);
  });

  it("shows all page numbers for small result sets", () => {
    expect(getPaginationItems(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it("keeps large page controls bounded and includes the current page", () => {
    expect(getPaginationItems(500, 1000)).toEqual([
      1,
      "ellipsis",
      499,
      500,
      501,
      "ellipsis",
      1000,
    ]);
    expect(getPaginationItems(999, 1000)).toEqual([
      1,
      "ellipsis",
      998,
      999,
      1000,
    ]);
  });
});
