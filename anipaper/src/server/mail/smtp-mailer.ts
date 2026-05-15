import nodemailer from "nodemailer";
import { env } from "@/lib/env";
import type { Mailer } from "./mailer";

export class SmtpMailer implements Mailer {
  private transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  async sendOtp(email: string, code: string) {
    await this.transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject: "Anipaper login code",
      text: `Your Anipaper login code is ${code}. It expires in 10 minutes.`,
    });
  }
}
