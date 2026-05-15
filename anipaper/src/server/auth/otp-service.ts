import { randomInt, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { OTP_TTL_MINUTES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { Mailer } from "@/server/mail/mailer";

const scrypt = promisify(scryptCb);

export function createOtpCode() {
  return `${randomInt(0, 1_000_000)}`.padStart(6, "0");
}

export async function hashOtpCode(code: string) {
  const salt = `${randomInt(1, 1_000_000_000)}`;
  const derived = (await scrypt(code, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyOtpHash(code: string, storedHash: string) {
  const [salt, hashHex] = storedHash.split(":");
  if (!salt || !hashHex) return false;
  const derived = (await scrypt(code, salt, 64)) as Buffer;
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export async function requestOtp(email: string, mailer: Mailer) {
  const code = createOtpCode();
  const codeHash = await hashOtpCode(code);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.emailOtp.create({
    data: {
      email,
      codeHash,
      expiresAt,
    },
  });

  await mailer.sendOtp(email, code);
}

export async function verifyOtp(email: string, code: string) {
  const otp = await prisma.emailOtp.findFirst({
    where: {
      email,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otp) {
    throw new Error("OTP_NOT_FOUND");
  }

  if (otp.expiresAt < new Date()) {
    throw new Error("OTP_EXPIRED");
  }

  const valid = await verifyOtpHash(code, otp.codeHash);
  if (!valid) {
    await prisma.emailOtp.update({
      where: { id: otp.id },
      data: { attempts: { increment: 1 } },
    });
    throw new Error("OTP_INVALID");
  }

  await prisma.emailOtp.update({
    where: { id: otp.id },
    data: { consumedAt: new Date() },
  });

  return true;
}
