import { describe, expect, it } from "vitest";
import { clampPage, getAdjacentPage } from "./pagination";

describe("pagination", () => {
  it("keeps the effective page inside the current page range", () => {
    expect(clampPage(8, 2)).toBe(2);
    expect(clampPage(0, 2)).toBe(1);
    expect(clampPage(4, 0)).toBe(1);
  });

  it("navigates from the clamped page when the stored page is stale", () => {
    expect(getAdjacentPage(8, 2, -1)).toBe(1);
    expect(getAdjacentPage(8, 2, 1)).toBe(2);
  });

  it("does not navigate outside the first or last page", () => {
    expect(getAdjacentPage(1, 2, -1)).toBe(1);
    expect(getAdjacentPage(2, 2, 1)).toBe(2);
  });
});
