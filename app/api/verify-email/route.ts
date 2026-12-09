import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/** GET /api/verify-email?token=... — marks the profile verified, audits, redirects to /login. */
export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(
      new URL("/login?error=missing-token", req.url)
    );
  }

  const record = await prisma.email_verification_tokens.findUnique({
    where: { token },
  });

  if (!record || record.expires_at < new Date()) {
    return NextResponse.redirect(
      new URL("/login?error=invalid-or-expired", req.url)
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.profiles.update({
      where: { id: record.profile_id },
      data: { email_verified_at: new Date() },
    });
    await tx.email_verification_tokens.delete({ where: { token } });
    await tx.audit_events.create({
      data: {
        actor_id: record.profile_id,
        action: "USER_EMAIL_VERIFIED",
        entity_type: "profiles",
        entity_id: record.profile_id,
        details: {},
      },
    });
  });

  return NextResponse.redirect(new URL("/login?verified=1", req.url));
}
