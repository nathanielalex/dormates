export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const UPLOAD_RATE_LIMIT_MAX = 10;
export const UPLOAD_RATE_LIMIT_WINDOW_MS = 60 * 1000;

const ALLOWED_EXTENSIONS: Record<AllowedImageMimeType, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const CANONICAL_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export function resetUploadRateLimitStore(): void {
  rateLimitStore.clear();
}

export function checkUploadRateLimit(
  uid: string,
  now: number = Date.now(),
  maxRequests: number = UPLOAD_RATE_LIMIT_MAX,
  windowMs: number = UPLOAD_RATE_LIMIT_WINDOW_MS
): { allowed: boolean; retryAfterSeconds: number } {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }

  const existing = rateLimitStore.get(uid);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(uid, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function parseAllowedImageMimeType(
  contentTypeHeader: string | null
): AllowedImageMimeType | null {
  if (!contentTypeHeader) return null;
  const mime = contentTypeHeader.split(";")[0]?.trim().toLowerCase();
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    return mime as AllowedImageMimeType;
  }
  return null;
}

export function verifyImageMagicBytes(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  return false;
}

export function sanitizeImageFilename(
  filename: string,
  mimeType: AllowedImageMimeType
): string {
  const withoutPaths = filename.replace(/[/\\]+/g, "_").replace(/\.\.+/g, "_");
  const cleaned = withoutPaths
    .replace(/[^a-zA-Z0-9_.-]/g, "_")
    .replace(/^\.+/, "");

  const allowedExts = ALLOWED_EXTENSIONS[mimeType];
  const canonicalExt = CANONICAL_EXTENSION[mimeType];
  const lastDot = cleaned.lastIndexOf(".");

  let base = cleaned;
  let ext = "";
  if (lastDot > 0) {
    base = cleaned.slice(0, lastDot);
    ext = cleaned.slice(lastDot).toLowerCase();
  }

  const safeBase = base.replace(/\.+/g, "_").replace(/^_+|_+$/g, "") || "image";
  const safeExt = allowedExts.includes(ext) ? ext : canonicalExt;
  return `${safeBase}${safeExt}`;
}

export async function readBodyWithLimit(
  body: ReadableStream<Uint8Array>,
  maxBytes: number
): Promise<
  | { ok: true; buffer: ArrayBuffer }
  | { ok: false; reason: "too_large" | "empty" }
> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: "too_large" };
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) {
    return { ok: false, reason: "empty" };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, buffer: merged.buffer };
}
