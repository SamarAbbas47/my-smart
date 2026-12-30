import { describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";

const {
  ownerProfiles,
  staffProfiles,
  customerProfiles,
  seedProfiles,
  buildNamedProfiles,
  hashPhonePassword,
  seedUsers,
} = await import("./seed-users.mjs") as {
  ownerProfiles: Array<{ role: string }>;
  staffProfiles: Array<{ role: string }>;
  customerProfiles: Array<{ role: string }>;
  seedProfiles: Array<{ id: string; email: string; role: string }>;
  buildNamedProfiles: (
    env: Record<string, string | undefined>
  ) => Array<{
    id: string;
    email: string;
    full_name: string;
    phone: string;
    role: string;
  }>;
  hashPhonePassword: (phone: string) => Promise<string>;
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

  it("builds optional owner and staff profiles from complete environment settings", () => {
    const profiles = buildNamedProfiles({
      SEED_SAMAR_NAME: "Demo Owner",
      SEED_SAMAR_EMAIL: "owner@example.test",
      SEED_SAMAR_PHONE: "+923001234567",
      SEED_AYESHA_NAME: "Demo Staff One",
      SEED_AYESHA_EMAIL: "staff1@example.test",
      SEED_AYESHA_PHONE: "+923001234568",
      SEED_AREEBA_NAME: "Demo Staff Two",
      SEED_AREEBA_EMAIL: "staff2@example.test",
      SEED_AREEBA_PHONE: "+923001234569",
    });

    expect(profiles.map((profile) => profile.role)).toEqual([
      "owner",
      "sales_staff",
      "sales_staff",
    ]);
    expect(profiles.map((profile) => profile.full_name)).toEqual([
      "Demo Owner",
      "Demo Staff One",
      "Demo Staff Two",
    ]);
    expect(buildNamedProfiles({})).toEqual([]);
  });

  it("rejects partially configured profiles and hashes the phone-based password", async () => {
    expect(() =>
      buildNamedProfiles({
        SEED_SAMAR_NAME: "Demo Owner",
      })
    ).toThrow("SEED_SAMAR must define NAME, EMAIL, and PHONE together");

    const phone = "+923001234567";
    const passwordHash = await hashPhonePassword(phone);
    expect(passwordHash).not.toBe(phone);
    expect(await bcrypt.compare(phone, passwordHash)).toBe(true);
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
