import { describe, expect, it } from "vitest";

const {
  ownerProfiles,
  staffProfiles,
  customerProfiles,
  seedProfiles,
} = require("./seed-users.cjs") as {
  ownerProfiles: Array<{ role: string }>;
  staffProfiles: Array<{ role: string }>;
  customerProfiles: Array<{ role: string }>;
  seedProfiles: Array<{ id: string; email: string; role: string }>;
};

describe("deterministic mock seed users", () => {
  it("creates 2 owners, 2 staff and 20 customers", () => {
    expect(ownerProfiles).toHaveLength(2);
    expect(staffProfiles).toHaveLength(2);
    expect(customerProfiles).toHaveLength(20);
    expect(seedProfiles).toHaveLength(24);
  });

  it("uses unique deterministic IDs and email addresses", () => {
    expect(new Set(seedProfiles.map((profile) => profile.id)).size).toBe(24);
    expect(new Set(seedProfiles.map((profile) => profile.email)).size).toBe(24);
  });

  it("keeps every seed profile on an allowed role", () => {
    expect(seedProfiles.every((profile) =>
      ["owner", "sales_staff", "customer"].includes(profile.role)
    )).toBe(true);
  });
});
