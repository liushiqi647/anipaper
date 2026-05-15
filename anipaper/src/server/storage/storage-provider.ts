export type StoredAssetInput = {
  wallpaperId: string;
  assetName: string;
  bytes: Buffer;
  mimeType: string;
};

export type StoredAsset = {
  path: string;
  size: number;
  mimeType: string;
};

export interface StorageProvider {
  saveAsset(input: StoredAssetInput): Promise<StoredAsset>;
}
