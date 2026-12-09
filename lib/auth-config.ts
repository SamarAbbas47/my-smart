import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { isRateLimited } from "@/lib/rate-limit";

/**
 * Auth.js v5 (rules.md F1/F3):
 * - Credentials (email + bcrypt password) against the Prisma `profiles` table.
 * - Email must be verified (`email_verified_at`) before sign-in is allowed.
 * - JWT sessions in HTTP-only cookies (no adapter tables needed).
 * - Roles: owner > sales_staff > customer (hierarchy in lib/auth-guard.ts).
 * - Sign-in is rate limited (F4) and audited (F8, in the credentials authorize below).
 */

export const ROLE_RANK: Record<string, number> = {
  owner: 3,
  sales_staff: 2,
  customer: 1,
};

export const nextAuthConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");

        if (!email || !password) return null;

        if (isRateLimited(`signin:${email}`, 5, 15 * 60_000)) {
          throw new Error("Too many attempts. Try again in 15 minutes.");
        }

        const profile = await prisma.profiles.findUnique({
          where: { email },
        });

        if (!profile?.password_hash) return null;
        if (!profile.email_verified_at) return null;

        const ok = await bcrypt.compare(password, profile.password_hash);
        if (!ok) return null;

        return {
          id: profile.id,
          email: profile.email,
          name: profile.full_name,
          role: profile.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "customer";
        token.name = user.name ?? token.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = String(token.role ?? "customer");
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      // F8: audit every sign-in
      try {
        await prisma.audit_events.create({
          data: {
            actor_id: user.id,
            action: "USER_SIGNIN",
            entity_type: "profiles",
            entity_id: user.id,
            details: { email: user.email ?? null },
          },
        });
      } catch (e) {
        console.error("[auth] sign-in audit failed:", e);
      }
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(nextAuthConfig);
