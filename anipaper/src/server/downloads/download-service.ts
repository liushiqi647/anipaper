import { AssetType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { spendPoints } from "@/server/points/point-service";

export async function authorizeDownload(input: {
  userId: string | null;
  wallpaperId: string;
  assetType: "ORIGINAL" | "DESKTOP" | "MOBILE" | "TABLET" | "FREE_WATERMARKED";
}) {
  if (input.assetType !== "FREE_WATERMARKED" && !input.userId) {
    throw new Error("UNAUTHORIZED");
  }

  const asset = await prisma.wallpaperAsset.findFirst({
    where: {
      wallpaperId: input.wallpaperId,
      type: input.assetType as AssetType,
    },
  });

  if (!asset) throw new Error("ASSET_NOT_FOUND");

  if (input.assetType !== "FREE_WATERMARKED") {
    const wallpaper = await prisma.wallpaper.findUnique({ where: { id: input.wallpaperId } });
    if (!wallpaper) throw new Error("WALLPAPER_NOT_FOUND");

    await spendPoints({
      userId: input.userId as string,
      amount: wallpaper.pointPrice,
      reason: `Download ${input.assetType}`,
      wallpaperId: input.wallpaperId,
    });

    await prisma.download.create({
      data: {
        userId: input.userId as string,
        wallpaperId: input.wallpaperId,
        assetType: input.assetType as AssetType,
        pointsSpent: wallpaper.pointPrice,
      },
    });
  }

  return { filePath: asset.path, mimeType: asset.mimeType };
}
