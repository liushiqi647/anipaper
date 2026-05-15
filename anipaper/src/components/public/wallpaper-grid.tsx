import { WallpaperCard } from "./wallpaper-card";

type Item = { id: string; slug: string; title: string };

export function WallpaperGrid({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return <p className="rounded-md border border-dashed border-white/20 p-8 text-sm text-slate-300">No wallpapers yet. Admin can add wallpapers from the admin panel.</p>;
  }

  return (
    <div data-testid="wallpaper-grid" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <WallpaperCard key={item.id} item={item} />
      ))}
    </div>
  );
}
