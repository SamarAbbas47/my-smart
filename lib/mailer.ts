import nodemailer from "nodemailer";

/** Email via Brevo SMTP (env: BREVO_*). Falls back to logging the link when SMTP is unset. */
export async function sendVerificationEmail(
  to: string,
  verifyUrl: string
): Promise<{ sent: boolean; error?: string }> {
  const host = process.env.BREVO_SMTP_HOST;
  const user = process.env.BREVO_SMTP_USER;
  const pass = process.env.BREVO_SMTP_PASS;

  if (!host || !user || !pass) {
    console.warn("[mailer] BREVO SMTP not configured; verification link follows:");
    console.warn(verifyUrl);
    return { sent: false, error: "SMTP not configured" };
  }

  const transport = nodemailer.createTransport({
    host,
    port: Number(process.env.BREVO_SMTP_PORT ?? 587),
    secure: Number(process.env.BREVO_SMTP_PORT ?? 587) === 465,
    auth: { user, pass },
  });

  try {
    await transport.sendMail({
      from: `"${process.env.BREVO_SENDER_NAME ?? "Shahmeer Electronics"}" <${process.env.BREVO_SENDER_EMAIL}>`,
      to,
      subject: "Verify your email — Shahmeer Electronics",
      text: `Welcome!\n\nVerify your email to activate your account: please click on the link below \t and this link is expire in 24 hours  \n${verifyUrl}\n\nThis link expires in 24 hours.`,
      html: `<p>Welcome!</p><p>Verify your email to activate your account:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
    });
    return { sent: true };
  } catch (err) {
    console.error("[mailer] send failed:", err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : "send failed",
    };
  }
}
