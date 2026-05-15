import { NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/server/auth/session-service";
import { verifyOtp } from "@/server/auth/otp-service";

const bodySchema = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  code: z.string().regex(/^\d{6}$/),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    await verifyOtp(body.email, body.code);

    const user = await prisma.user.upsert({
      where: { email: body.email },
      update: {},
      create: {
        email: body.email,
        inviteCode: crypto.randomUUID().replace(/-/g, "").slice(0, 10),
      },
    });

    const token = await createSession(user.id);

    const response = NextResponse.json({ ok: true, user: { id: user.id, email: user.email } });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD" }, { status: 400 });
    }

    if (error instanceof Error) {
      const code = error.message;
      if (code === "OTP_NOT_FOUND" || code === "OTP_EXPIRED" || code === "OTP_INVALID") {
        return NextResponse.json({ ok: false, error: code }, { status: 400 });
      }
    }

    return NextResponse.json({ ok: false, error: "OTP_VERIFY_FAILED" }, { status: 500 });
  }
}
