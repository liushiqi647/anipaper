import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wallpaper: { findUnique: vi.fn() },
    wallpaperAsset: { findFirst: vi.fn() },
    download: { create: vi.fn() },
  },
}));

vi.mock("@/server/points/point-service", () => ({ spendPoints: vi.fn() }));

import { authorizeDownload } from "./download-service";

describe("download-service", () => {
  it("rejects anonymous paid download", async () => {
    await expect(authorizeDownload({ userId: null, wallpaperId: "w1", assetType: "DESKTOP" })).rejects.toThrow("UNAUTHORIZED");
  });
});
