import { put } from "@vercel/blob";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
// vercel cannot use next api
export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");

  if (!filename) {
    return NextResponse.json(
      { error: "Filename is required" },
      { status: 400 }
    );
  }

  if (!request.body) {
    return NextResponse.json(
      { error: "Request body is missing" },
      { status: 400 }
    );
  }

  const uniqueFilename = `${randomUUID()}-${sanitizeFilename(filename)}`;
  const contentType = request.headers.get("content-type") ?? undefined;

  try {
    const fileBuffer = await request.arrayBuffer();

    if (fileBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty" },
        { status: 400 }
      );
    }

    const blob = await put(uniqueFilename, fileBuffer, {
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

function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
}
