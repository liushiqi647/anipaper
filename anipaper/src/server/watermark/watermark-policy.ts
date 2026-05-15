export function isWatermarkedAsset(type: string) {
  return type === "PREVIEW_WATERMARKED" || type === "FREE_WATERMARKED";
}

export function requiresPoints(type: string) {
  return ["ORIGINAL", "DESKTOP", "MOBILE", "TABLET"].includes(type);
}
