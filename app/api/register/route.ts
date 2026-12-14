// import { NextRequest, NextResponse } from "next/server";
// import bcrypt from "bcryptjs";
// import { randomBytes } from "crypto";
// import prisma from "@/lib/prisma";
// import { handleApiError } from "@/lib/auth-guard";
// import { isRateLimited } from "@/lib/rate-limit";
// import { sendVerificationEmail } from "@/lib/mailer";

// /** POST /api/register — rules.md F3: bcrypt hash, email verification required before sign-in.
//  *  New users get role `customer`; an email listed in OWNER_EMAIL bootstraps as `owner`. */
// export async function POST(req: NextRequest) {
//   try {
//     if (isRateLimited(`register:${req.headers.get("x-forwarded-for") ?? "local"}`, 10, 60 * 60_000)) {
//       return NextResponse.json(
//         { error: "Too many registrations from this client. Try later." },
//         { status: 429 }
//       );
//     }

//     const body = await req.json();
//     const email = String(body.email ?? "").trim().toLowerCase();
//     const password = String(body.password ?? "");
//     const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
//     const phone = typeof body.phone === "string" ? body.phone.trim() : "";

//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
//       return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
//     }
//     if (password.length < 8) {
//       return NextResponse.json(
//         { error: "Password must be at least 8 characters" },
//         { status: 400 }
//       );
//     }

//     const existing = await prisma.profiles.findUnique({ where: { email } });
//     if (existing) {
//       return NextResponse.json(
//         { error: "An account with this email already exists" },
//         { status: 409 }
//       );
//     }

//     const ownerEmails = (process.env.OWNER_EMAIL ?? "")
//       .split(",")
//       .map((e) => e.trim().toLowerCase())
//       .filter(Boolean);
//     const role = ownerEmails.includes(email) ? "owner" : "customer";

//     const password_hash = await bcrypt.hash(password, 10);
//     const token = randomBytes(32).toString("hex");
//     const expires_at = new Date(Date.now() + 24 * 60 * 60_000);
//     const id = crypto.randomUUID();

//     const profile = await prisma.$transaction(async (tx) => {
//       const created = await tx.profiles.create({
//         data: {
//           id,
//           email,
//           password_hash,
//           full_name: full_name || null,
//           phone: phone || null,
//           role: role as never,
//         },
//       });

//       await tx.email_verification_tokens.create({
//         data: { token, profile_id: created.id, expires_at },
//       });

//       await tx.audit_events.create({
//         data: {
//           actor_id: created.id,
//           action: "USER_REGISTERED",
//           entity_type: "profiles",
//           entity_id: created.id,
//           details: { email, role },
//         },
//       });

//       return created;
//     });

//     const origin =
//       process.env.NEXT_PUBLIC_APP_URL ??
//       (req.headers.get("origin") || `http://localhost:3000`);
//     const verifyUrl = `${origin}/api/verify-email?token=${token}`;
//     const mail = await sendVerificationEmail(email, verifyUrl);

//     return NextResponse.json(
//       {
//         profile: { id: profile.id, email: profile.email, role: profile.role },
//         emailSent: mail.sent,
//         emailError: mail.error,
//         message: mail.sent
//           ? "Account created. Check your email to verify, then sign in."
//           : "Account created. Verification email could not be sent (see server log for the link).",
//       },
//       { status: 201 }
//     );
//   } catch (err) {
//     return handleApiError(err);
//   }
// }
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/auth-guard";
import { isRateLimited } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/mailer";

/** POST /api/register — rules.md F3: bcrypt hash, email verification required before sign-in.
-  New users get role `customer`; an email listed in OWNER_EMAIL bootstraps as `owner`. */
export async function POST(req: NextRequest) {
  try {
    if (isRateLimited(`register:${req.headers.get("x-forwarded-for") ?? "local"}`, 10, 60 * 60_000)) {
      return NextResponse.json(
        { error: "Too many registrations from this client. Try later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
//regex email format 
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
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
//owner email listed in env 
    const ownerEmails = (process.env.OWNER_EMAIL ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);//remove empty valuee 
    const role = ownerEmails.includes(email) ? "owner" : "customer";

    const password_hash = await bcrypt.hash(password, 10);
    const token = randomBytes(32).toString("hex");
    const expires_at = new Date(Date.now() + 24 * 60 * 60_000);
    const id = crypto.randomUUID();

    const profile = await prisma.$transaction(async (tx) => {
      // 1. Pehle auth.users mein user record banayein taake foreign keys pass ho jayein
      await tx.$executeRaw`
        INSERT INTO auth.users (
          instance_id,
          id,
          aud,
          role,
          email,
          encrypted_password,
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
          NOW(),
          NOW(),
          '{"provider":"email","providers":["email"]}'::jsonb,
          '{}'::jsonb,
          false
        )
        ON CONFLICT (id) DO NOTHING
      `;

      // 2. Ab profiles mein create/upsert karein (agar DB trigger ne row banayi ho to update ho jayegi)
      const created = await tx.profiles.upsert({
        where: { id },
        update: {
          email,
          password_hash,
          full_name: full_name || null,
          phone: phone || null,
          role: role as never,
        },
        create: {
          id,
          email,
          password_hash,
          full_name: full_name || null,
          phone: phone || null,
          role: role as never,
        },
      });

      // 3. Email verification token save karein
      await tx.email_verification_tokens.create({
        data: { token, profile_id: created.id, expires_at },
      });

      // 4. Audit log save karein (ab created.id auth.users mein mojood hai, is liye error nahi aayega)
      await tx.audit_events.create({
        data: {
          actor_id: created.id,
          action: "USER_REGISTERED",
          entity_type: "profiles",
          entity_id: created.id,
          details: { email, role },
        },
      });

      return created;
    });

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ??
      (req.headers.get("origin") || `http://localhost:3000`);
    const verifyUrl = `${origin}/api/verify-email?token=${token}`;
    const mail = await sendVerificationEmail(email, verifyUrl);

    return NextResponse.json(
      {
        profile: { id: profile.id, email: profile.email, role: profile.role },
        emailSent: mail.sent,
        emailError: mail.error,
        message: mail.sent
          ? "Account created. Check your email to verify, then sign in."
          : "Account created. Verification email could not be sent (see server log for the link).",
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}