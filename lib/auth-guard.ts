import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { auth } from "@/lib/auth-config";
import prisma from "@/lib/prisma";

/** Role hierarchy: owner (3) > sales_staff (2) > customer (1) — rules.md F1/F9. */
export type StaffRole = "owner" | "sales_staff";
export type UserRole = StaffRole | "customer";

export const ROLE_RANK: Record<string, number> = {
  owner: 3,
  sales_staff: 2,
  customer: 1,
};

export function roleAtLeast(role: string, min: UserRole): boolean {
  return (ROLE_RANK[role] ?? 0) >= (ROLE_RANK[min] ?? 99);
}

export interface AuthenticatedProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  preferred_language: string | null;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Reads the Auth.js session (HTTP-only cookie), then loads the live profile
 * from the DB so role changes (PATCH /api/profiles by owner) take effect
 * without waiting for a new token. Also auto-promotes emails listed in
 * OWNER_EMAIL or SEED_OWNER_EMAIL to `owner`.
 */
export async function getCurrentProfile(): Promise<AuthenticatedProfile | null> {
  try {
    const session = await auth();
    const id = session?.user?.id;
    if (!id) return null;

    const profile = await prisma.profiles.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        role: true,
        preferred_language: true,
      },
    });

    if (!profile) return null;

    // Auto-promote agar email .env ke OWNER_EMAIL ya SEED_OWNER_EMAIL se match kare
    const ownerEmails = [
      ...(process.env.OWNER_EMAIL ?? "").split(","),
      process.env.SEED_OWNER_EMAIL ?? "",
    ]
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (
      profile.email &&
      ownerEmails.includes(profile.email.toLowerCase()) &&
      profile.role !== "owner"
    ) {
      const promoted = await prisma.profiles.update({
        where: { id: profile.id },
        data: { role: "owner" },
        select: {
          id: true,
          email: true,
          full_name: true,
          phone: true,
          role: true,
          preferred_language: true,
        },
      });
      return { ...promoted, role: promoted.role as UserRole };
    }

    return { ...profile, role: profile.role as UserRole };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<AuthenticatedProfile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new AuthError(
      "Unauthorized: Sign in required (guests can only browse the catalog)",
      401
    );
  }
  return profile;
}

/** Minimum-role check using the hierarchy: requireRole(['sales_staff']) admits staff AND owner. */
export async function requireRole(
  allowedRoles: StaffRole[]
): Promise<AuthenticatedProfile> {
  const profile = await requireAuth();
  const ok = allowedRoles.some((min) => roleAtLeast(profile.role, min));
  if (!ok) {
    throw new AuthError(
      `Forbidden: Requires one of roles [${allowedRoles.join(", ")}]`,
      403
    );
  }
  return profile;
}

export function handleApiError(err: unknown) {
  unstable_rethrow(err);

  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error("[API Error]:", err);
  const message =
    err instanceof Error ? err.message : "Internal Server Error";
  return NextResponse.json({ error: message }, { status: 500 });
}