import { describe, expect, it } from "vitest";
import { normalizeCatalogSearch } from "./search";

describe("catalog search normalization", () => {
  it("normalizes Unicode and trims whitespace", () => {
    expect(normalizeCatalogSearch("  Ｈａｉｅｒ  ")).toBe("Haier");
  });

  it("returns undefined for empty searches", () => {
    expect(normalizeCatalogSearch("   ")).toBeUndefined();
    expect(normalizeCatalogSearch(null)).toBeUndefined();
  });
});
