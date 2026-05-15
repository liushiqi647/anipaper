import { prisma } from "@/lib/prisma";

export async function listPublishedWallpapers(filters?: { categorySlug?: string; tagSlug?: string; q?: string }) {
  return prisma.wallpaper.findMany({
    where: {
      status: "PUBLISHED",
      ...(filters?.q
        ? {
            OR: [
              { title: { contains: filters.q, mode: "insensitive" } },
              { description: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(filters?.categorySlug ? { category: { slug: filters.categorySlug } } : {}),
      ...(filters?.tagSlug ? { tags: { some: { tag: { slug: filters.tagSlug } } } } : {}),
    },
    include: {
      category: true,
      tags: { include: { tag: true } },
      assets: true,
    },
    orderBy: { publishedAt: "desc" },
  });
}

export async function getPublishedWallpaperBySlug(slug: string) {
  return prisma.wallpaper.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      tags: { include: { tag: true } },
      assets: true,
    },
  });
}
