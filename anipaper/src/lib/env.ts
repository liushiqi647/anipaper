import { z } from "zod";

export function parseAdminEmails(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("postgresql://localhost:5432/anipaper"),
  SESSION_SECRET: z.string().min(32).default("00000000000000000000000000000000"),
  ADMIN_EMAILS: z.string().default(""),
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().min(1).default("user"),
  SMTP_PASS: z.string().min(1).default("pass"),
  SMTP_FROM: z.string().min(1).default("Anipaper <noreply@example.com>"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  UPLOAD_DIR: z.string().default("uploads/wallpapers"),
});

export const env = envSchema.parse(process.env);
export const adminEmails = parseAdminEmails(env.ADMIN_EMAILS);