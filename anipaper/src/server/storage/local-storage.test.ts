import { describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LocalStorageProvider } from "./local-storage";

describe("local-storage", () => {
  it("rejects unsupported MIME types", async () => {
    const root = mkdtempSync(join(tmpdir(), "anipaper-storage-"));
    const provider = new LocalStorageProvider(root);
    await expect(
      provider.saveAsset({
        wallpaperId: "w1",
        assetName: "bad.bin",
        bytes: Buffer.from("x"),
        mimeType: "application/octet-stream",
      }),
    ).rejects.toThrow("UNSUPPORTED_MIME_TYPE");
    rmSync(root, { recursive: true, force: true });
  });
});
