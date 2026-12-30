import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { put } from "@vercel/blob";
import { POST } from "@/app/api/image/upload/route";
import { verifyFirebaseIdToken } from "@/lib/firebaseAuthServer";
import {
  MAX_IMAGE_SIZE_BYTES,
  resetUploadRateLimitStore,
  UPLOAD_RATE_LIMIT_MAX,
} from "@/lib/imageUploadSecurity";

vi.mock("@vercel/blob", () => ({
  put: vi.fn(),
}));

vi.mock("@/lib/firebaseAuthServer", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/firebaseAuthServer")
  >("@/lib/firebaseAuthServer");
  return {
    ...actual,
    verifyFirebaseIdToken: vi.fn(),
  };
});

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const WEBP_HEADER = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x04, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

const DEFAULT_AUTH_HEADER = { authorization: "Bearer test-token" };

describe("POST /api/image/upload", () => {
  const originalDisableUploads = process.env.DISABLE_IMAGE_UPLOADS;

  beforeEach(() => {
    vi.mocked(verifyFirebaseIdToken).mockResolvedValue({
      uid: "user-1",
      email: "user@example.com",
    });
    delete process.env.DISABLE_IMAGE_UPLOADS;
    resetUploadRateLimitStore();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetUploadRateLimitStore();
    if (originalDisableUploads === undefined) {
      delete process.env.DISABLE_IMAGE_UPLOADS;
    } else {
      process.env.DISABLE_IMAGE_UPLOADS = originalDisableUploads;
    }
  });

  it("rejects unauthenticated requests with 401 when Authorization header is missing", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: { "content-type": "image/png" },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Authentication required",
    });
    expect(verifyFirebaseIdToken).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
  });

  it("rejects malformed Authorization headers with 401", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          authorization: "Basic dXNlcjpwYXNz",
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Authentication required",
    });
    expect(verifyFirebaseIdToken).not.toHaveBeenCalled();
  });

  it("rejects invalid or expired tokens with 401", async () => {
    vi.mocked(verifyFirebaseIdToken).mockRejectedValueOnce(
      new Error("ID token has expired")
    );

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Invalid or expired authentication token",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("returns 403 when DISABLE_IMAGE_UPLOADS is true", async () => {
    process.env.DISABLE_IMAGE_UPLOADS = "true";

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Image uploads are disabled in demo mode",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("rate limits excessive uploads per user with 429 and Retry-After header", async () => {
    vi.mocked(put).mockResolvedValue({
      url: "https://example.public.blob.vercel-storage.com/test.png",
      downloadUrl: "https://example.public.blob.vercel-storage.com/test.png",
      pathname: "test.png",
      contentType: "image/png",
      contentDisposition: 'inline; filename="test.png"',
      etag: "mock-etag",
    });

    for (let i = 0; i < UPLOAD_RATE_LIMIT_MAX; i++) {
      const request = new Request(
        "http://localhost:3000/api/image/upload?filename=photo.png",
        {
          method: "POST",
          headers: {
            ...DEFAULT_AUTH_HEADER,
            "content-type": "image/png",
          },
          body: PNG_HEADER,
        }
      );
      const response = await POST(request);
      expect(response.status).toBe(200);
    }

    const blockedRequest = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );
    const blockedResponse = await POST(blockedRequest);
    expect(blockedResponse.status).toBe(429);
    expect(Number(blockedResponse.headers.get("Retry-After"))).toBeGreaterThan(
      0
    );
    await expect(blockedResponse.json()).resolves.toEqual({
      error: "Too many upload requests. Please try again later.",
    });
    expect(put).toHaveBeenCalledTimes(UPLOAD_RATE_LIMIT_MAX);
  });

  it("returns 400 when filename query param is missing", async () => {
    const request = new Request("http://localhost:3000/api/image/upload", {
      method: "POST",
      headers: {
        ...DEFAULT_AUTH_HEADER,
        "content-type": "image/png",
      },
      body: PNG_HEADER,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Filename is required",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it.each(["text/html", "image/svg+xml", ""])(
    "rejects disallowed MIME type %j with 415",
    async (mime) => {
      const headers: Record<string, string> = { ...DEFAULT_AUTH_HEADER };
      if (mime) headers["content-type"] = mime;

      const request = new Request(
        "http://localhost:3000/api/image/upload?filename=evil.html",
        {
          method: "POST",
          headers,
          body: new TextEncoder().encode("<script>alert(1)</script>"),
        }
      );

      const response = await POST(request);
      expect(response.status).toBe(415);
      await expect(response.json()).resolves.toEqual({
        error: "Unsupported file type. Allowed types: JPEG, PNG, WebP.",
      });
      expect(put).not.toHaveBeenCalled();
    }
  );

  it("returns 400 when request.body is null", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Request body is missing",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("returns 400 when uploaded file body is empty", async () => {
    const emptyStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.close();
      },
    });
    const init: RequestInit & { duplex: "half" } = {
      method: "POST",
      headers: {
        ...DEFAULT_AUTH_HEADER,
        "content-type": "image/png",
      },
      body: emptyStream,
      duplex: "half",
    };
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=empty.png",
      init
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Uploaded file is empty",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("rejects uploads with Content-Length exceeding 5 MB with 413", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=huge.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
          "content-length": String(MAX_IMAGE_SIZE_BYTES + 1),
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(413);
    await expect(response.json()).resolves.toEqual({
      error: "File exceeds the 5 MB size limit",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("rejects streamed bodies exceeding 5 MB with 413", async () => {
    const oversized = new Uint8Array(MAX_IMAGE_SIZE_BYTES + 1);
    oversized.set(PNG_HEADER, 0);

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=huge.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: oversized,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(413);
    await expect(response.json()).resolves.toEqual({
      error: "File exceeds the 5 MB size limit",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("rejects spoofed content whose magic bytes do not match declared MIME type with 415", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=fake.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: new TextEncoder().encode("<html>not an image</html>"),
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(415);
    await expect(response.json()).resolves.toEqual({
      error: "File content does not match the declared image type.",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("sanitizes path traversal and replaces disallowed extensions with canonical image extension", async () => {
    const mockBlob = {
      url: "https://example.public.blob.vercel-storage.com/test.png",
      downloadUrl: "https://example.public.blob.vercel-storage.com/test.png",
      pathname: "test.png",
      contentType: "image/png",
      contentDisposition: 'inline; filename="test.png"',
      etag: "mock-etag",
    };
    vi.mocked(put).mockResolvedValueOnce(mockBlob);

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=../my%20photo%20(1)!.html",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(mockBlob);

    expect(put).toHaveBeenCalledTimes(1);
    const [uploadedName, uploadedBody, options] = vi.mocked(put).mock.calls[0];
    expect(uploadedName).toMatch(/^[0-9a-f-]{36}-my_photo__1\.png$/);
    expect(uploadedName).not.toContain("/");
    expect(uploadedName).not.toContain("..");
    expect(uploadedName).not.toContain(" ");
    expect(uploadedBody).toBeInstanceOf(ArrayBuffer);
    expect((uploadedBody as ArrayBuffer).byteLength).toBe(PNG_HEADER.byteLength);
    expect(options).toEqual({
      access: "public",
      contentType: "image/png",
    });
  });

  it("accepts valid JPEG and WebP uploads", async () => {
    vi.mocked(put).mockResolvedValue({
      url: "https://example.public.blob.vercel-storage.com/test",
      downloadUrl: "https://example.public.blob.vercel-storage.com/test",
      pathname: "test",
      contentType: "image/jpeg",
      contentDisposition: 'inline; filename="test"',
      etag: "mock-etag",
    });

    const jpegRes = await POST(
      new Request("http://localhost:3000/api/image/upload?filename=room.jpeg", {
        method: "POST",
        headers: { ...DEFAULT_AUTH_HEADER, "content-type": "image/jpeg" },
        body: JPEG_HEADER,
      })
    );
    expect(jpegRes.status).toBe(200);
    expect(vi.mocked(put).mock.calls[0][0]).toMatch(/\.jpeg$/);

    const webpRes = await POST(
      new Request("http://localhost:3000/api/image/upload?filename=room.webp", {
        method: "POST",
        headers: { ...DEFAULT_AUTH_HEADER, "content-type": "image/webp" },
        body: WEBP_HEADER,
      })
    );
    expect(webpRes.status).toBe(200);
    expect(vi.mocked(put).mock.calls[1][0]).toMatch(/\.webp$/);
  });

  it("returns 500 when @vercel/blob put rejects", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(put).mockRejectedValueOnce(new Error("Blob outage"));

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: {
          ...DEFAULT_AUTH_HEADER,
          "content-type": "image/png",
        },
        body: PNG_HEADER,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Failed to upload image",
    });
  });
});
