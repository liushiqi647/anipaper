import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { env } from "@/lib/env";
import type { StorageProvider, StoredAsset, StoredAssetInput } from "./storage-provider";

const ALLOWED_MIME_TYPES = new Set(["image/webp", "image/jpeg", "image/png"]);

export class LocalStorageProvider implements StorageProvider {
  constructor(private readonly uploadRoot = env.UPLOAD_DIR) {}

  async saveAsset(input: StoredAssetInput): Promise<StoredAsset> {
    if (!ALLOWED_MIME_TYPES.has(input.mimeType)) {
      throw new Error("UNSUPPORTED_MIME_TYPE");
    }

    const root = resolve(this.uploadRoot);
    const folder = resolve(join(root, input.wallpaperId));
    if (!folder.startsWith(root)) {
      throw new Error("INVALID_STORAGE_PATH");
    }

    await mkdir(folder, { recursive: true });

    const safeName = input.assetName.replace(/[^a-zA-Z0-9._-]/g, "-");
    const target = resolve(join(folder, safeName));
    if (!target.startsWith(root)) {
      throw new Error("INVALID_STORAGE_PATH");
    }

    await writeFile(target, input.bytes);

    return {
      path: target,
      size: input.bytes.length,
      mimeType: input.mimeType,
    };
  }
}
