import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { pathToFileURL } from "node:url";

const DEMO_PASSWORD_HASH =
  "$2b$10$4nymiyZ53YcjPD42qkWfI.A1zIzxbvfax6sxxasAL7CTkldB.NbbS";

const ownerProfiles = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    email: "owner1@smartelectro.local",
    full_name: "Store Owner 1",
    phone: "03000000001",
    role: "owner",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    email: "owner2@smartelectro.local",
    full_name: "Store Owner 2",
    phone: "03000000002",
    role: "owner",
  },
];

const staffProfiles = [
  {
    id: "00000000-0000-4000-8000-000000000011",
    email: "staff1@smartelectro.local",
    full_name: "Sales Staff 1",
    phone: "03000000011",
    role: "sales_staff",
  },
  {
    id: "00000000-0000-4000-8000-000000000012",
    email: "staff2@smartelectro.local",
    full_name: "Sales Staff 2",
    phone: "03000000012",
    role: "sales_staff",
  },
];

const customerProfiles = Array.from({ length: 20 }, (_, index) => {
  const number = index + 1;
  return {
    id: `00000000-0000-4000-8000-${String(100 + number).padStart(12, "0")}`,
    email: `customer${String(number).padStart(2, "0")}@smartelectro.local`,
    full_name: `Mock Customer ${number}`,
    phone: `03000000${String(number).padStart(3, "0")}`,
    role: "customer",
  };
});

const seedProfiles = [...ownerProfiles, ...staffProfiles, ...customerProfiles];

async function seedUsers() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Mock seed data cannot run in production");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    let created = 0;
    let updated = 0;

    for (const profile of seedProfiles) {
      const existing = await prisma.profiles.findUnique({
        where: { email: profile.email },
      });

      await prisma.profiles.upsert({
        where: { email: profile.email },
        create: {
          ...profile,
          password_hash: DEMO_PASSWORD_HASH,
          email_verified_at: new Date("2026-12-08T00:00:00.000Z"),
          preferred_language: profile.role === "customer" ? "ur" : "en",
        },
        update: {
          id: profile.id,
          full_name: profile.full_name,
          phone: profile.phone,
          role: profile.role,
          password_hash: DEMO_PASSWORD_HASH,
          email_verified_at: new Date("2026-12-08T00:00:00.000Z"),
          preferred_language: profile.role === "customer" ? "ur" : "en",
        },
      });

      if (existing) updated += 1;
      else created += 1;
    }

    console.log(
      JSON.stringify(
        {
          profiles: seedProfiles.length,
          owners: ownerProfiles.length,
          salesStaff: staffProfiles.length,
          customers: customerProfiles.length,
          created,
          updated,
        },
        null,
        2
      )
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

export {
  ownerProfiles,
  staffProfiles,
  customerProfiles,
  seedProfiles,
  seedUsers,
};

const entryFile = process.argv[1]
  ? pathToFileURL(process.argv[1]).href
  : "";

if (import.meta.url === entryFile) {
  seedUsers().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
