import { describe, expect, it } from "vitest";
import { isWatermarkedAsset, requiresPoints } from "./watermark-policy";

describe("watermark-policy", () => {
  it("marks preview and free assets as watermarked", () => {
    expect(isWatermarkedAsset("PREVIEW_WATERMARKED")).toBe(true);
    expect(isWatermarkedAsset("FREE_WATERMARKED")).toBe(true);
  });

  it("requires points for paid asset types", () => {
    expect(requiresPoints("ORIGINAL")).toBe(true);
    expect(requiresPoints("DESKTOP")).toBe(true);
    expect(requiresPoints("MOBILE")).toBe(true);
    expect(requiresPoints("TABLET")).toBe(true);
    expect(requiresPoints("FREE_WATERMARKED")).toBe(false);
  });
});
