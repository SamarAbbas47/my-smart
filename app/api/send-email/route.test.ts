import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendEmailMock } = vi.hoisted(() => ({
  sendEmailMock: vi.fn(),
}));

vi.mock("@/src/lib/email", () => ({
  sendEmail: sendEmailMock,
}));

import { POST } from "./route";

describe("POST /api/send-email", () => {
  beforeEach(() => {
    sendEmailMock.mockReset();
  });

  it("validates the recipient and returns the Brevo message ID", async () => {
    sendEmailMock.mockResolvedValue({
      sent: true,
      provider: "api",
      messageId: "test-message-id",
    });

    const response = await POST(
      new Request("http://localhost/api/send-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "customer@example.com" }),
      })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      message: "Email accepted by Brevo",
      messageId: "test-message-id",
    });
    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "customer@example.com",
        subject: "Welcome to SmartElectro — Email Integration Test",
      }),
      "api"
    );
  });

  it("rejects an invalid recipient", async () => {
    const response = await POST(
      new Request("http://localhost/api/send-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      })
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Please enter a valid email address",
    });
  });

  it("returns a clear server error when Brevo cannot send", async () => {
    sendEmailMock.mockResolvedValue({
      sent: false,
      provider: "api",
      error: "Brevo API key is missing",
    });

    const response = await POST(
      new Request("http://localhost/api/send-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "customer@example.com" }),
      })
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Brevo API key is missing",
    });
  });
});
