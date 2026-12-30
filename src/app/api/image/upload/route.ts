import { put } from "@vercel/blob";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import {
  extractBearerToken,
  verifyFirebaseIdToken,
} from "@/lib/firebaseAuthServer";
import {
  checkUploadRateLimit,
  MAX_IMAGE_SIZE_BYTES,
  parseAllowedImageMimeType,
  readBodyWithLimit,
  sanitizeImageFilename,
  verifyImageMagicBytes,
} from "@/lib/imageUploadSecurity";

export async function POST(request: Request): Promise<NextResponse> {
  const token = extractBearerToken(request.headers.get("authorization"));
  if (!token) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  let uid: string;
  try {
    const decoded = await verifyFirebaseIdToken(token);
    uid = decoded.uid;
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token" },
      { status: 401 }
    );
  }

  if (process.env.DISABLE_IMAGE_UPLOADS === "true") {
    return NextResponse.json(
      { error: "Image uploads are disabled in demo mode" },
      { status: 403 }
    );
  }

  const rateLimit = checkUploadRateLimit(uid);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many upload requests. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename")?.trim();

  if (!filename) {
    return NextResponse.json(
      { error: "Filename is required" },
      { status: 400 }
    );
  }

  const contentType = parseAllowedImageMimeType(
    request.headers.get("content-type")
  );
  if (!contentType) {
    return NextResponse.json(
      { error: "Unsupported file type. Allowed types: JPEG, PNG, WebP." },
      { status: 415 }
    );
  }

  if (!request.body) {
    return NextResponse.json(
      { error: "Request body is missing" },
      { status: 400 }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 5 MB size limit" },
        { status: 413 }
      );
    }
  }

  const bodyResult = await readBodyWithLimit(request.body, MAX_IMAGE_SIZE_BYTES);
  if (!bodyResult.ok) {
    if (bodyResult.reason === "too_large") {
      return NextResponse.json(
        { error: "File exceeds the 5 MB size limit" },
        { status: 413 }
      );
    }
    return NextResponse.json(
      { error: "Uploaded file is empty" },
      { status: 400 }
    );
  }

  if (!verifyImageMagicBytes(new Uint8Array(bodyResult.buffer), contentType)) {
    return NextResponse.json(
      { error: "File content does not match the declared image type." },
      { status: 415 }
    );
  }

  const uniqueFilename = `${randomUUID()}-${sanitizeImageFilename(filename, contentType)}`;

  try {
    const blob = await put(uniqueFilename, bodyResult.buffer, {
      access: "public",
      contentType,
    });

    return NextResponse.json(blob);
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
