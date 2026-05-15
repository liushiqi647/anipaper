import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-white/10 bg-black/30 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-wide text-cyan-300">Anipaper</Link>
        <nav className="flex gap-4 text-sm text-slate-200">
          <Link href="/wallpapers">Wallpapers</Link>
          <Link href="/favorites">Favorites</Link>
          <Link href="/points">Points</Link>
          <Link href="/login">Login</Link>
        </nav>
      </div>
    </header>
  );
}
