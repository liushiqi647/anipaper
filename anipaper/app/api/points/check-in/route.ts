import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/server/auth/current-user";
import { checkIn } from "@/server/points/check-in-service";

export async function POST() {
  try {
    const user = await requireCurrentUser();
    const result = await checkIn(user.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_CHECKED_IN") {
      return NextResponse.json({ ok: false, error: "ALREADY_CHECKED_IN" }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
}
