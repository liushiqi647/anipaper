import Link from "next/link";

type Item = { id: string; slug: string; title: string; image?: string };

export function WallpaperCard({ item }: { item: Item }) {
  return (
    <article className="overflow-hidden rounded-md border border-white/10 bg-panel">
      <div className="aspect-[16/10] bg-slate-800" />
      <div className="p-3">
        <h3 className="text-sm font-medium">{item.title}</h3>
        <Link className="mt-2 inline-block text-xs text-cyan-300" href={`/wallpapers/${item.slug}`}>
          View
        </Link>
      </div>
    </article>
  );
}
