import nodemailer from "nodemailer";
import { parseServerEnv } from "../env";

export type EmailProvider = "api" | "smtp";

export type SendEmailInput = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export type SendEmailResult =
  | { sent: true; provider: EmailProvider; messageId?: string }
  | { sent: false; provider: EmailProvider; error: string };

export async function sendEmail(
  input: SendEmailInput,
  providerOverride?: EmailProvider
): Promise<SendEmailResult> {
  const env = parseServerEnv();
  const provider =
    providerOverride ?? env.BREVO_EMAIL_PROVIDER ?? "api";

  if (!env.BREVO_SENDER_EMAIL || !env.BREVO_SENDER_NAME) {
    return {
      sent: false,
      provider,
      error: "Brevo sender configuration is missing",
    };
  }

  if (!input.to || (!input.text && !input.html)) {
    return {
      sent: false,
      provider,
      error: "Email recipient and content are required",
    };
  }

  if (provider === "api") {
    if (!env.BREVO_API_KEY) {
      return {
        sent: false,
        provider,
        error: "Brevo API key is missing",
      };
    }

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": env.BREVO_API_KEY,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: env.BREVO_SENDER_NAME,
            email: env.BREVO_SENDER_EMAIL,
          },
          to: [{ email: input.to }],
          subject: input.subject,
          textContent: input.text,
          htmlContent: input.html,
        }),
      });
      const result = (await response.json()) as {
        messageId?: string;
        message?: string;
      };

      if (!response.ok) {
        return {
          sent: false,
          provider,
          error: result.message ?? "Brevo rejected the email request",
        };
      }

      return { sent: true, provider, messageId: result.messageId };
    } catch (error) {
      return {
        sent: false,
        provider,
        error: error instanceof Error ? error.message : "Brevo API send failed",
      };
    }
  }

  if (
    !env.BREVO_SMTP_HOST ||
    !env.BREVO_SMTP_USER ||
    !env.BREVO_SMTP_PASS
  ) {
    return {
      sent: false,
      provider,
      error: "Brevo SMTP configuration is missing",
    };
  }

  try {
    const port = env.BREVO_SMTP_PORT ?? 587;
    const transport = nodemailer.createTransport({
      host: env.BREVO_SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: env.BREVO_SMTP_USER,
        pass: env.BREVO_SMTP_PASS,
      },
    });

    await transport.sendMail({
      from: `"${env.BREVO_SENDER_NAME}" <${env.BREVO_SENDER_EMAIL}>`,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });

    return { sent: true, provider };
  } catch (error) {
    return {
      sent: false,
      provider,
      error: error instanceof Error ? error.message : "Brevo SMTP send failed",
    };
  }
}
