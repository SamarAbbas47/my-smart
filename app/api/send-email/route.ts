
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body.email;

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME;

    if (!apiKey || !senderEmail || !senderName) {
      return NextResponse.json(
        { error: "Brevo environment variables are missing" },
        { status: 500 }
      );
    }
//brevo ki api ko request 
    const brevoResponse = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: senderName,
            email: senderEmail,
          },
          to: [{ email }],
          subject: "Welcome to SmartElectro — Email Integration Test",
          htmlContent: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Welcome to Smart Electro!</h2>
              <p>Your email integration is working successfully.</p>
              <p>This is a test email sent from our Next.js application using Brevo.</p>
              <p>Thank you!</p>
            </div>
          `,
        }),
      }
    );

    const result = await brevoResponse.json();

    if (!brevoResponse.ok) {
      console.error("Brevo error:", result);

      return NextResponse.json(
        { error: "Brevo rejected the email request", details: result },
        { status: brevoResponse.status }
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
