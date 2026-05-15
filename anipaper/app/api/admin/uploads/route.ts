import { NextResponse } from "next/server";
import { AssetType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/server/auth/admin-guard";
import { LocalStorageProvider } from "@/server/storage/local-storage";

const validTypes = new Set<AssetType>([
  "ORIGINAL",
  "DESKTOP",
  "MOBILE",
  "TABLET",
  "PREVIEW_WATERMARKED",
  "FREE_WATERMARKED",
]);

export async function POST(request: Request) {
  try {
    await requireAdminUser();

    const form = await request.formData();
    const wallpaperId = String(form.get("wallpaperId") ?? "");
    const assetType = String(form.get("assetType") ?? "") as AssetType;
    const width = Number(form.get("width") ?? 0);
    const height = Number(form.get("height") ?? 0);
    const file = form.get("file");

    if (!wallpaperId || !validTypes.has(assetType) || !file || !(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const storage = new LocalStorageProvider();
    const saved = await storage.saveAsset({
      wallpaperId,
      assetName: file.name,
      bytes,
      mimeType: file.type,
    });

    const asset = await prisma.wallpaperAsset.upsert({
      where: {
        wallpaperId_type: {
          wallpaperId,
          type: assetType,
        },
      },
      update: {
        path: saved.path,
        size: saved.size,
        mimeType: saved.mimeType,
        width,
        height,
      },
      create: {
        wallpaperId,
        type: assetType,
        path: saved.path,
        size: saved.size,
        mimeType: saved.mimeType,
        width,
        height,
      },
    });

    return NextResponse.json({ ok: true, asset });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UPLOAD_FAILED";
    const status = message === "FORBIDDEN" ? 403 : message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
