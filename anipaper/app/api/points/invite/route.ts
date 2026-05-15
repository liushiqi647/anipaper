import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { requireCurrentUser } from "@/server/auth/current-user";
import { createInviteUrl } from "@/server/points/invite-service";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    const inviteUrl = createInviteUrl(env.APP_URL, user.inviteCode);
    return NextResponse.json({ ok: true, inviteUrl });
  } catch {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
}
