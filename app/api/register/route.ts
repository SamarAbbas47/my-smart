import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/auth-guard";
import { isRateLimited } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

/** POST /api/register — rules.md F3: bcrypt hash, email verification required before sign-in.
 * New users get role `customer`; an email listed in OWNER_EMAIL or SEED_OWNER_EMAIL bootstraps as `owner`. */
export async function POST(req: NextRequest) {
  try {
    if (
      isRateLimited(
        `register:${req.headers.get("x-forwarded-for") ?? "local"}`,
        10,
        60 * 60_000
      )
    ) {
      return NextResponse.json(
        { error: "Too many registrations from this client. Try later." },
        { status: 429 }
      );
    }

    const body = await req.json();

    const seedOwnerEmail = (process.env.SEED_OWNER_EMAIL ?? "")
      .trim()
      .toLowerCase();
    const seedOwnerPassword = (process.env.SEED_OWNER_PASSWORD ?? "").trim();
    const seedOwnerName = (process.env.SEED_OWNER_NAME ?? "").trim();

    const email = String(body.email ?? seedOwnerEmail ?? "")
      .trim()
      .toLowerCase();
    const rawPassword =
      typeof body.password === "string" && body.password.length > 0
        ? body.password
        : email && email === seedOwnerEmail
          ? seedOwnerPassword
          : "";
    const password = String(rawPassword);

    const full_name =
      typeof body.full_name === "string" && body.full_name.trim().length > 0
        ? body.full_name.trim()
        : email && email === seedOwnerEmail
          ? seedOwnerName
          : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    const isSeedOwner = Boolean(
      email && seedOwnerEmail && email === seedOwnerEmail
    );

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    const minPasswordLength = isSeedOwner ? 6 : 8;
    if (password.length < minPasswordLength) {
      return NextResponse.json(
        { error: `Password must be at least ${minPasswordLength} characters` },
        { status: 400 }
      );
    }

    const existing = await prisma.profiles.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const ownerEmails = [
      ...(process.env.OWNER_EMAIL ?? "").split(","),
      seedOwnerEmail,
    ]
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const role = ownerEmails.includes(email) ? "owner" : "customer";

    const password_hash = await bcrypt.hash(password, 10);
    const token = randomBytes(32).toString("hex");
    const expires_at = new Date(Date.now() + 24 * 60 * 60_000);

    // Check karein ke kahin user pehle se auth.users mein to nahi hai
    const existingAuthUsers = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id::text FROM auth.users WHERE LOWER(email) = ${email} LIMIT 1
    `;
    const id = existingAuthUsers[0]?.id ?? crypto.randomUUID();

    const profile = await prisma.$transaction(async (tx) => {
      // 1. Sirf tab INSERT karein jab auth.users mein pehle se mojood na ho
      if (existingAuthUsers.length === 0) {
        await tx.$executeRaw`
          INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            created_at,
            updated_at,
            raw_app_meta_data,
            raw_user_meta_data,
            is_super_admin
          )
          VALUES (
            '00000000-0000-0000-0000-000000000000',
            ${id}::uuid,
            'authenticated',
            'authenticated',
            ${email},
            ${password_hash},
            ${isSeedOwner ? new Date() : null},
            NOW(),
            NOW(),
            '{"provider":"email","providers":["email"]}'::jsonb,
            ${JSON.stringify({ full_name: full_name || null })}::jsonb,
            false
          )
          ON CONFLICT (id) DO NOTHING
        `;
      } else {
        await tx.$executeRaw`
          UPDATE auth.users
          SET encrypted_password = ${password_hash},
              email_confirmed_at = COALESCE(email_confirmed_at, ${isSeedOwner ? new Date() : null}),
              updated_at = NOW()
          WHERE id = ${id}::uuid
        `;
      }

      // 2. Ab profiles mein create/upsert karein
      const created = await tx.profiles.upsert({
        where: { id },
        update: {
          email,
          password_hash,
          full_name: full_name || null,
          phone: phone || null,
          role: role as never,
          ...(isSeedOwner ? { email_verified_at: new Date() } : {}),
        },
        create: {
          id,
          email,
          password_hash,
          full_name: full_name || null,
          phone: phone || null,
          role: role as never,
          ...(isSeedOwner ? { email_verified_at: new Date() } : {}),
        },
      });

      // 3. Email verification token save karein
      await tx.email_verification_tokens.create({
        data: { token, profile_id: created.id, expires_at },
      });

      // 4. Audit log save karein
      await tx.audit_events.create({
        data: {
          actor_id: created.id,
          action: "USER_REGISTERED",
          entity_type: "profiles",
          entity_id: created.id,
          details: { email, role, seeded: isSeedOwner },
        },
      });

      return created;
    });

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ??
      (req.headers.get("origin") || `http://localhost:3000`);
    const verifyUrl = `${origin}/api/verify-email?token=${token}`;
    const mail = isSeedOwner
      ? { sent: false, error: undefined }
      : await sendVerificationEmail(email, verifyUrl);

    return NextResponse.json(
      {
        profile: { id: profile.id, email: profile.email, role: profile.role },
        emailSent: mail.sent,
        emailError: mail.error,
        message: isSeedOwner
          ? "Seed owner account created."
          : mail.sent
            ? "Account created. Check your email to verify, then sign in."
            : "Account created. Verification email could not be sent (see server log for the link).",
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}