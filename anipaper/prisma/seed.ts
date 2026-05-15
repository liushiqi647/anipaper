import { PrismaClient, SourceType, WallpaperStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const category = await prisma.category.upsert({
    where: { slug: "anime" },
    update: {},
    create: { name: "Anime", slug: "anime", sortOrder: 1 },
  });

  const tag = await prisma.tag.upsert({
    where: { slug: "4k" },
    update: {},
    create: { name: "4K", slug: "4k" },
  });

  const wallpaper = await prisma.wallpaper.upsert({
    where: { slug: "starlit-city-anime" },
    update: {},
    create: {
      title: "Starlit City Anime",
      slug: "starlit-city-anime",
      description: "A premium dark anime city wallpaper sample.",
      status: WallpaperStatus.PUBLISHED,
      sourceType: SourceType.ORIGINAL,
      sourceNote: "Seed sample for local development.",
      categoryId: category.id,
      pointPrice: 10,
      publishedAt: new Date(),
      tags: {
        create: [{ tagId: tag.id }],
      },
    },
  });

  await prisma.wallpaperAsset.createMany({
    data: [
      {
        wallpaperId: wallpaper.id,
        type: "PREVIEW_WATERMARKED",
        path: "/sample/preview-watermarked.webp",
        width: 1280,
        height: 720,
        size: 0,
        mimeType: "image/webp",
      },
      {
        wallpaperId: wallpaper.id,
        type: "DESKTOP",
        path: "/sample/desktop.webp",
        width: 3840,
        height: 2160,
        size: 0,
        mimeType: "image/webp",
      },
    ],
    skipDuplicates: true,
  });
}

main().finally(async () => {
  await prisma.$disconnect();
});