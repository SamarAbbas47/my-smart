import { describe, expect, it } from "vitest";
import {
  endOfKarachiDay,
  formatInKarachi,
  getKarachiDateParts,
  startOfKarachiDay,
  startOfKarachiMonth,
  toUtcTimestamp,
} from "./time";

describe("Asia/Karachi time helpers", () => {
  it("converts a UTC instant across the Karachi midnight boundary", () => {
    expect(
      getKarachiDateParts("2026-12-31T19:30:00.000Z")
    ).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    });
  });

  it("stores UTC timestamps as UTC Date values", () => {
    const utc = toUtcTimestamp("2026-12-31T19:30:00.000Z");

    expect(utc.toISOString()).toBe("2026-12-31T19:30:00.000Z");
  });

  it("returns the Karachi day boundary as an UTC instant", () => {
    expect(
      startOfKarachiDay("2026-12-31T19:30:00.000Z").toISOString()
    ).toBe("2026-12-31T19:00:00.000Z");
  });

  it("returns the end of the Karachi day inclusive at milliseconds", () => {
    expect(
      endOfKarachiDay("2026-12-31T19:30:00.000Z").toISOString()
    ).toBe("2027-01-01T18:59:59.999Z");
  });

  it("returns the Karachi month boundary as an UTC instant", () => {
    expect(
      startOfKarachiMonth("2026-12-31T19:30:00.000Z").toISOString()
    ).toBe("2026-12-31T19:00:00.000Z");
  });

  it("formats output in Asia/Karachi", () => {
    expect(
      formatInKarachi(
        "2026-12-31T19:30:00.000Z",
        "en-GB",
        {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }
      )
    ).toBe("01 Jan 2027, 00:30");
  });

  it("rejects invalid dates", () => {
    expect(() => toUtcTimestamp("not-a-date")).toThrow(RangeError);
  });
});
