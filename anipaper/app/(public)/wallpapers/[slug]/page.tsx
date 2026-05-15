import { notFound } from "next/navigation";
import { WallpaperDetail } from "@/components/public/wallpaper-detail";
import { getPublishedWallpaperBySlug } from "@/server/wallpapers/wallpaper-query";

export const dynamic = "force-dynamic";

export default async function WallpaperDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wallpaper = await getPublishedWallpaperBySlug(slug);
  if (!wallpaper) return notFound();
  return <WallpaperDetail title={wallpaper.title} description={wallpaper.description} />;
}
