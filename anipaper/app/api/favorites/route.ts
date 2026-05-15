import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/server/auth/current-user";

export async function GET() {
  try {
    const user = await requireCurrentUser();
    const data = await prisma.favorite.findMany({ where: { userId: user.id }, include: { wallpaper: true } });
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireCurrentUser();
    const { wallpaperId } = (await request.json()) as { wallpaperId?: string };
    if (!wallpaperId) return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD" }, { status: 400 });

    const existing = await prisma.favorite.findUnique({ where: { userId_wallpaperId: { userId: user.id, wallpaperId } } });
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ ok: true, favorited: false });
    }

    await prisma.favorite.create({ data: { userId: user.id, wallpaperId } });
    return NextResponse.json({ ok: true, favorited: true });
  } catch {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }
}
