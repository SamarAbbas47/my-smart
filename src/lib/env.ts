import { z } from "zod";

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  BREVO_API_KEY: z.string().min(1).optional(),
  BREVO_EMAIL_PROVIDER: z.enum(["api", "smtp"]).optional(),
  BREVO_SENDER_EMAIL: z.email().optional(),
  BREVO_SENDER_NAME: z.string().min(1).optional(),
  BREVO_SMTP_HOST: z.string().min(1).optional(),
  BREVO_SMTP_PORT: z.coerce.number().int().positive().optional(),
  BREVO_SMTP_USER: z.string().min(1).optional(),
  BREVO_SMTP_PASS: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_URL: z.url().optional(),
  AUTH_SECRET: z.string().min(1).optional(),
  SEED_OWNER_EMAIL: z.email().optional(),
  SEED_OWNER_PASSWORD: z.string().min(1).optional(),
  SEED_OWNER_NAME: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  input: Record<string, string | undefined> = process.env
): ServerEnv {
  const normalized = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      typeof value === "string" && value.trim() === "" ? undefined : value,
    ])
  );
  return serverEnvSchema.parse(normalized);
}
