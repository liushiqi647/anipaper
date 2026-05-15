import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/server/auth/admin-guard";
import { listPublishedWallpapers } from "@/server/wallpapers/wallpaper-query";
import { createWallpaper } from "@/server/wallpapers/wallpaper-service";
import { wallpaperInputSchema } from "@/server/wallpapers/wallpaper-validation";

const querySchema = z.object({
  category: z.string().optional(),
  tag: z.string().optional(),
  q: z.string().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.parse({
    category: searchParams.get("category") ?? undefined,
    tag: searchParams.get("tag") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  const data = await listPublishedWallpapers({
    categorySlug: parsed.category,
    tagSlug: parsed.tag,
    q: parsed.q,
  });

  return NextResponse.json({ ok: true, data });
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const body = wallpaperInputSchema.parse(await request.json());
    const data = await createWallpaper(body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "CREATE_FAILED";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
