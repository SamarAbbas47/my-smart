
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/src/lib/email";

const sendEmailRequestSchema = z.object({
  email: z.email("Please enter a valid email address"),
});

export async function POST(request: Request) {
  try {
    const parsed = sendEmailRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const result = await sendEmail(
      {
        to: parsed.data.email,
        subject: "Welcome to SmartElectro — Email Integration Test",
        text: "Welcome to Smart Electro! Your email integration is working successfully.",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to Smart Electro!</h2>
            <p>Your email integration is working successfully.</p>
            <p>This is a test email sent from our Next.js application using Brevo.</p>
            <p>Thank you!</p>
          </div>
        `,
      },
      "api"
    );

    if (!result.sent) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Email accepted by Brevo",
      messageId: result.messageId,
    });
  } catch (error) {
    console.error("Send email error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
