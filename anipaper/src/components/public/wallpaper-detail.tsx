export function WallpaperDetail({ title, description }: { title: string; description?: string | null }) {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-slate-300">{description ?? "No description"}</p>
    </section>
  );
}
