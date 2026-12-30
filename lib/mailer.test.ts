import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendEmailMock } = vi.hoisted(() => ({
  sendEmailMock: vi.fn(),
}));

vi.mock("@/src/lib/email", () => ({
  sendEmail: sendEmailMock,
}));

import { sendVerificationEmail } from "./mailer";

describe("verification email SMTP integration", () => {
  beforeEach(() => {
    sendEmailMock.mockReset();
  });

  it("uses the shared email wrapper with SMTP", async () => {
    sendEmailMock.mockResolvedValue({ sent: true, provider: "smtp" });

    const result = await sendVerificationEmail(
      "customer@example.com",
      "https://example.com/api/verify-email?token=test"
    );

    expect(result).toEqual({ sent: true });
    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "customer@example.com",
        subject: "Verify your email — Shahmeer Electronics",
        text: expect.stringContaining("verify-email?token=test"),
        html: expect.stringContaining("verify-email?token=test"),
      }),
      "smtp"
    );
  });

  it("returns a clear result when SMTP cannot send", async () => {
    sendEmailMock.mockResolvedValue({
      sent: false,
      provider: "smtp",
      error: "Brevo SMTP configuration is missing",
    });

    const result = await sendVerificationEmail(
      "customer@example.com",
      "https://example.com/verify"
    );

    expect(result).toEqual({
      sent: false,
      error: "Brevo SMTP configuration is missing",
    });
  });
});
