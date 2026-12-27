import type { PutBlobResult } from "@vercel/blob";
import { auth } from "@/firebase/firebaseConfig";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export async function uploadImage(file: File): Promise<PutBlobResult> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type. Allowed types: JPEG, PNG, WebP.");
  }

  if (file.size === 0) {
    throw new Error("Selected image file is empty.");
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image file exceeds the 5 MB size limit.");
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error("You must be signed in to upload images.");
  }

  const idToken = await currentUser.getIdToken();

  const response = await fetch(
    `/api/image/upload?filename=${encodeURIComponent(file.name)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": file.type,
      },
      body: file,
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "error" in result &&
      typeof (result as { error?: unknown }).error === "string"
        ? (result as { error: string }).error
        : "Failed to upload image.";
    throw new Error(message);
  }

  if (
    !result ||
    typeof result !== "object" ||
    !("url" in result) ||
    typeof (result as { url?: unknown }).url !== "string"
  ) {
    throw new Error("Unexpected response from image upload.");
  }

  return result as PutBlobResult;
}
