import { describe, expect, it, vi } from "vitest";

const { tx } = vi.hoisted(() => ({
  tx: {
    wallpaper: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
    wallpaperTag: { deleteMany: vi.fn(), createMany: vi.fn() },
    wallpaperAsset: { findFirst: vi.fn() },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: vi.fn(async (fn: any) => fn(tx)),
    wallpaperAsset: tx.wallpaperAsset,
    wallpaper: tx.wallpaper,
  },
}));

import { createWallpaper, publishWallpaper, updateWallpaper } from "./wallpaper-service";

const baseInput = {
  title: "A",
  slug: "a",
  categoryId: "c1",
  sourceType: "ORIGINAL" as const,
  tagIds: ["t1", "t2"],
  pointPrice: 10,
};

describe("wallpaper-service", () => {
  it("createWallpaper creates tag relations", async () => {
    tx.wallpaper.create.mockResolvedValueOnce({ id: "w1" } as never);
    await createWallpaper(baseInput as any);
    expect(tx.wallpaperTag.createMany).toHaveBeenCalled();
  });

  it("updateWallpaper replaces tag relations", async () => {
    tx.wallpaper.update.mockResolvedValueOnce({ id: "w1" } as never);
    await updateWallpaper("w1", baseInput as any);
    expect(tx.wallpaperTag.deleteMany).toHaveBeenCalled();
    expect(tx.wallpaperTag.createMany).toHaveBeenCalled();
  });

  it("publishWallpaper requires preview asset", async () => {
    tx.wallpaperAsset.findFirst.mockResolvedValueOnce(null as never);
    await expect(publishWallpaper("w1")).rejects.toThrow("PREVIEW_REQUIRED");
  });
});
