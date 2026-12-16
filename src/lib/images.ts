export const DEFAULT_PROPERTY_IMAGE = "/placeholder-1.jpg";
export const DEFAULT_HOUSE_FALLBACK_IMAGE = "/house1.jpg";

/** Returns a trimmed image source string, or the fallback when empty/missing. */
export function getFallbackImageSrc(
  src: string | null | undefined,
  fallback: string = DEFAULT_PROPERTY_IMAGE
): string {
  const trimmed = src?.trim();
  return trimmed ? trimmed : fallback;
}

function getValidPhotos(
  photos?: readonly (string | null | undefined)[] | null
): string[] {
  if (!photos) return [];
  const valid: string[] = [];
  for (const photo of photos) {
    const trimmed = photo?.trim();
    if (trimmed) valid.push(trimmed);
  }
  return valid;
}

/** Returns the first non-empty property photo URL, or the fallback image path. */
export function getPropertyPrimaryImage(
  photos?: readonly (string | null | undefined)[] | null,
  fallback: string = DEFAULT_PROPERTY_IMAGE
): string {
  return getValidPhotos(photos)[0] ?? fallback;
}

/** Returns up to maxCount valid secondary property photos after the primary photo. */
export function getPropertySecondaryImages(
  photos?: readonly (string | null | undefined)[] | null,
  maxCount: number = 3
): string[] {
  if (maxCount <= 0) return [];
  return getValidPhotos(photos).slice(1, 1 + maxCount);
}

/** Returns a trimmed avatar image URL, or undefined so AvatarFallback renders cleanly. */
export function getAvatarImageSrc(
  src: string | null | undefined
): string | undefined {
  const trimmed = src?.trim();
  return trimmed ? trimmed : undefined;
}
