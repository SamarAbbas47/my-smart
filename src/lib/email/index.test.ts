import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("nodemailer", () => ({
  default: {
    createTransport: vi.fn(() => ({
      sendMail: vi.fn().mockResolvedValue({ messageId: "smtp-test" }),
    })),
  },
}));

import { sendEmail } from "./index";

describe("shared Brevo email wrapper", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends through the Brevo API provider", async () => {
    vi.stubEnv("BREVO_API_KEY", "test-api-key");
    vi.stubEnv("BREVO_SENDER_EMAIL", "sender@example.com");
    vi.stubEnv("BREVO_SENDER_NAME", "Shahmeer Electronics");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ messageId: "api-test" }),
          { status: 201, headers: { "content-type": "application/json" } }
        )
      )
    );

    const result = await sendEmail(
      {
        to: "customer@example.com",
        subject: "Test",
        text: "Hello",
      },
      "api"
    );

    expect(result).toEqual({
      sent: true,
      provider: "api",
      messageId: "api-test",
    });
  });

  it("sends through the Brevo SMTP provider", async () => {
    vi.stubEnv("BREVO_SENDER_EMAIL", "sender@example.com");
    vi.stubEnv("BREVO_SENDER_NAME", "Shahmeer Electronics");
    vi.stubEnv("BREVO_SMTP_HOST", "smtp.example.com");
    vi.stubEnv("BREVO_SMTP_PORT", "587");
    vi.stubEnv("BREVO_SMTP_USER", "smtp-user");
    vi.stubEnv("BREVO_SMTP_PASS", "smtp-pass");

    const result = await sendEmail(
      {
        to: "customer@example.com",
        subject: "Test",
        html: "<p>Hello</p>",
      },
      "smtp"
    );

    expect(result).toEqual({ sent: true, provider: "smtp" });
  });

  it("rejects missing sender configuration", async () => {
    vi.stubEnv("BREVO_SENDER_EMAIL", "");
    vi.stubEnv("BREVO_SENDER_NAME", "");

    const result = await sendEmail({
      to: "customer@example.com",
      subject: "Test",
      text: "Hello",
    });

    expect(result.sent).toBe(false);
  });
});
