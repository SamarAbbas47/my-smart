import { describe, expect, it } from "vitest";
import { getTextDirection } from "./text-direction";

describe("text direction", () => {
  it("detects Urdu and Punjabi script as RTL", () => {
    expect(getTextDirection("آپ کا پرائس کتنی ہے؟")).toBe("rtl");
  });

  it("detects English and Roman script as LTR", () => {
    expect(getTextDirection("What is the price")).toBe("ltr");
  });

  it("uses RTL when RTL characters dominate mixed text", () => {
    expect(getTextDirection("PKR 5000 برائے ایس سی")).toBe("rtl");
  });

  it("uses LTR for empty text", () => {
    expect(getTextDirection("")).toBe("ltr");
  });
});
