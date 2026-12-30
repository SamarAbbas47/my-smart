import { describe, expect, it } from "vitest";
import { parseServerEnv, serverEnvSchema } from "./env";

describe("server environment validation", () => {
  it("accepts valid optional environment values", () => {
    const env = parseServerEnv({
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://example",
      BREVO_SENDER_EMAIL: "sender@example.com",
      BREVO_EMAIL_PROVIDER: "smtp",
      BREVO_SMTP_PORT: "587",
      NEXT_PUBLIC_APP_URL: "https://example.com",
    });

    expect(env.BREVO_SMTP_PORT).toBe(587);
    expect(env.BREVO_EMAIL_PROVIDER).toBe("smtp");
  });

  it("rejects invalid email, URL, and SMTP port values", () => {
    expect(() =>
      parseServerEnv({
        BREVO_SENDER_EMAIL: "not-an-email",
      })
    ).toThrow();

    expect(() =>
      parseServerEnv({
        NEXT_PUBLIC_APP_URL: "not-a-url",
      })
    ).toThrow();

    expect(() =>
      serverEnvSchema.parse({
        BREVO_SMTP_PORT: "0",
      })
    ).toThrow();
  });

  it("treats blank optional environment values as unset", () => {
    const env = parseServerEnv({
      BREVO_API_KEY: " ",
      BREVO_SENDER_NAME: "",
      BREVO_SMTP_PORT: "",
    });

    expect(env.BREVO_API_KEY).toBeUndefined();
    expect(env.BREVO_SENDER_NAME).toBeUndefined();
    expect(env.BREVO_SMTP_PORT).toBeUndefined();
  });
});
