import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { getSessionUser } from "@/server/auth/session-service";
import { authorizeDownload } from "@/server/downloads/download-service";

export async function GET(request: Request, context: { params: Promise<{ wallpaperId: string }> }) {
  try {
    const { wallpaperId } = await context.params;
    const { searchParams } = new URL(request.url);
    const assetType = (searchParams.get("assetType") ?? "FREE_WATERMARKED") as
      | "ORIGINAL"
      | "DESKTOP"
      | "MOBILE"
      | "TABLET"
      | "FREE_WATERMARKED";

    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    const user = token ? await getSessionUser(token) : null;

    const result = await authorizeDownload({
      userId: user?.id ?? null,
      wallpaperId,
      assetType,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DOWNLOAD_FAILED";
    const status = message === "UNAUTHORIZED" ? 401 : message === "INSUFFICIENT_POINTS" ? 402 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
