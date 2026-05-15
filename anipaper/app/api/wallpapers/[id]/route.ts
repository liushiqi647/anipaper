import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/server/auth/admin-guard";
import { deleteWallpaper, updateWallpaper } from "@/server/wallpapers/wallpaper-service";
import { wallpaperInputSchema } from "@/server/wallpapers/wallpaper-validation";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
    const body = wallpaperInputSchema.parse(await request.json());
    const data = await updateWallpaper(id, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "UPDATE_FAILED";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
    await deleteWallpaper(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DELETE_FAILED";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
