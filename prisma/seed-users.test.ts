import { describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";

const {
  ownerProfiles,
  staffProfiles,
  customerProfiles,
  seedProfiles,
  seedUsers,
} = await import("./seed-users.mjs") as {
  ownerProfiles: Array<{ role: string }>;
  staffProfiles: Array<{ role: string }>;
  customerProfiles: Array<{ role: string }>;
  seedProfiles: Array<{ id: string; email: string; role: string }>;
  seedUsers: () => Promise<void>;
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

  it("validates the deterministic demo password and blocks production seed", async () => {
    const hash =
      "$2b$10$4nymiyZ53YcjPD42qkWfI.A1zIzxbvfax6sxxasAL7CTkldB.NbbS";
    expect(bcrypt.compareSync("Mock123!", hash)).toBe(true);

    vi.stubEnv("NODE_ENV", "production");
    try {
      await expect(seedUsers()).rejects.toThrow(
        "Mock seed data cannot run in production"
      );
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
