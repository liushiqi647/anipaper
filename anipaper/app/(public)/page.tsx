import { listPublishedWallpapers } from "@/server/wallpapers/wallpaper-query";
import { WallpaperGrid } from "@/components/public/wallpaper-grid";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let wallpapers: Array<{ id: string; slug: string; title: string }> = [];
  try {
    const data = await listPublishedWallpapers();
    wallpapers = data.map((w) => ({ id: w.id, slug: w.slug, title: w.title }));
  } catch {
    wallpapers = [];
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold">Anipaper</h1>
      <WallpaperGrid items={wallpapers} />
    </section>
  );
}
