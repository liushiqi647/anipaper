import { describe, expect, it } from "vitest";
import { wallpaperInputSchema } from "./wallpaper-validation";

describe("wallpaper-validation", () => {
  it("requires title", () => {
    const result = wallpaperInputSchema.safeParse({ slug: "a", categoryId: "c1", sourceType: "ORIGINAL" });
    expect(result.success).toBe(false);
  });

  it("requires sourceUrl or sourceNote for licensed/reposted", () => {
    const result = wallpaperInputSchema.safeParse({
      title: "x",
      slug: "x",
      categoryId: "c1",
      sourceType: "LICENSED",
    });
    expect(result.success).toBe(false);
  });
});
