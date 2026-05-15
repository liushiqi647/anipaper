import { WallpaperStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { WallpaperInput } from "./wallpaper-validation";

export async function createWallpaper(input: WallpaperInput) {
  return prisma.$transaction(async (tx) => {
    const wallpaper = await tx.wallpaper.create({
      data: {
        title: input.title,
        slug: input.slug,
        description: input.description,
        categoryId: input.categoryId,
        sourceType: input.sourceType,
        sourceAuthor: input.sourceAuthor,
        sourceUrl: input.sourceUrl,
        sourceNote: input.sourceNote,
        pointPrice: input.pointPrice,
        status: WallpaperStatus.DRAFT,
      },
    });

    if (input.tagIds.length > 0) {
      await tx.wallpaperTag.createMany({
        data: input.tagIds.map((tagId) => ({ wallpaperId: wallpaper.id, tagId })),
      });
    }

    return wallpaper;
  });
}

export async function updateWallpaper(id: string, input: WallpaperInput) {
  return prisma.$transaction(async (tx) => {
    const wallpaper = await tx.wallpaper.update({
      where: { id },
      data: {
        title: input.title,
        slug: input.slug,
        description: input.description,
        categoryId: input.categoryId,
        sourceType: input.sourceType,
        sourceAuthor: input.sourceAuthor,
        sourceUrl: input.sourceUrl,
        sourceNote: input.sourceNote,
        pointPrice: input.pointPrice,
      },
    });

    await tx.wallpaperTag.deleteMany({ where: { wallpaperId: id } });
    if (input.tagIds.length > 0) {
      await tx.wallpaperTag.createMany({
        data: input.tagIds.map((tagId) => ({ wallpaperId: id, tagId })),
      });
    }

    return wallpaper;
  });
}

export async function publishWallpaper(id: string) {
  const preview = await prisma.wallpaperAsset.findFirst({
    where: { wallpaperId: id, type: "PREVIEW_WATERMARKED" },
  });
  if (!preview) throw new Error("PREVIEW_REQUIRED");

  return prisma.wallpaper.update({
    where: { id },
    data: { status: WallpaperStatus.PUBLISHED, publishedAt: new Date() },
  });
}

export async function unpublishWallpaper(id: string) {
  return prisma.wallpaper.update({
    where: { id },
    data: { status: WallpaperStatus.DRAFT },
  });
}

export async function deleteWallpaper(id: string) {
  await prisma.wallpaper.delete({ where: { id } });
}
