import { NextResponse } from "next/server";
import { z } from "zod";
import { requestOtp } from "@/server/auth/otp-service";
import { SmtpMailer } from "@/server/mail/smtp-mailer";

const bodySchema = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    await requestOtp(body.email, new SmtpMailer());
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ ok: false, error: "INVALID_EMAIL" }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "OTP_REQUEST_FAILED" }, { status: 500 });
  }
}
