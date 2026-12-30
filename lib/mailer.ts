import { sendEmail } from "@/src/lib/email";

/** Email via Brevo SMTP (env: BREVO_*). Falls back to logging the link when SMTP is unset. */
export async function sendVerificationEmail(
  to: string,
  verifyUrl: string
): Promise<{ sent: boolean; error?: string }> {
  const result = await sendEmail(
    {
      to,
      subject: "Verify your email — Shahmeer Electronics",
      text: `Welcome!\n\nVerify your email to activate your account: please click the link below.\n${verifyUrl}\n\nThis link expires in 24 hours.`,
      html: `<p>Welcome!</p><p>Verify your email to activate your account:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
    },
    "smtp"
  );

  if (!result.sent) {
    console.warn("[mailer] verification email not sent:", result.error);
    return { sent: false, error: result.error };
  }

  return { sent: true };
}
