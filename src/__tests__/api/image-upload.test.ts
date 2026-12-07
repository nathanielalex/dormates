import { afterEach, describe, expect, it, vi } from "vitest";
import { put } from "@vercel/blob";
import { POST } from "@/app/api/image/upload/route";

vi.mock("@vercel/blob", () => ({
  put: vi.fn(),
}));

describe("POST /api/image/upload", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 400 when filename query param is missing", async () => {
    const request = new Request("http://localhost:3000/api/image/upload", {
      method: "POST",
      body: new Uint8Array([1, 2, 3]),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Filename is required",
    });
    expect(put).not.toHaveBeenCalled();
  });

  it("returns 400 when request.body is null", async () => {
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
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

  it("sanitizes unsafe filename characters, calls put with public access, and returns blob JSON", async () => {
    const mockBlob = {
      url: "https://example.public.blob.vercel-storage.com/test.png",
      downloadUrl: "https://example.public.blob.vercel-storage.com/test.png",
      pathname: "test.png",
      contentType: "image/png",
      contentDisposition: 'inline; filename="test.png"',
      etag: "mock-etag",
    };
    vi.mocked(put).mockResolvedValueOnce(mockBlob);

    const payload = new Uint8Array([137, 80, 78, 71]);
    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=../my%20photo%20(1)!.png",
      {
        method: "POST",
        headers: { "content-type": "image/png" },
        body: payload,
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(mockBlob);

    expect(put).toHaveBeenCalledTimes(1);
    const [uploadedName, uploadedBody, options] = vi.mocked(put).mock.calls[0];
    expect(uploadedName).toMatch(
      /^[0-9a-f-]{36}-\.\._my_photo__1__\.png$/
    );
    expect(uploadedName).not.toContain("/");
    expect(uploadedName).not.toContain(" ");
    expect(uploadedBody).toBeInstanceOf(ArrayBuffer);
    expect((uploadedBody as ArrayBuffer).byteLength).toBe(4);
    expect(options).toEqual({
      access: "public",
      contentType: "image/png",
    });
  });

  it("returns 500 when @vercel/blob put rejects", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(put).mockRejectedValueOnce(new Error("Blob outage"));

    const request = new Request(
      "http://localhost:3000/api/image/upload?filename=photo.png",
      {
        method: "POST",
        headers: { "content-type": "image/png" },
        body: new Uint8Array([1, 2, 3]),
      }
    );

    const response = await POST(request);
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Failed to upload image",
    });
  });

  describe("pending security requirements (TODO.md)", () => {
    it.todo("rejects unauthenticated requests with 401");
    it.todo("rejects disallowed MIME types (e.g. text/html) with 415");
    it.todo("rejects uploads exceeding the 5 MB size cap with 413");
  });
});
