import { afterEach, describe, expect, it, vi } from "vitest";
import { updateDoc } from "firebase/firestore";
import { updateApplicationStatus } from "@/firebase/services/application";

const { mockNow } = vi.hoisted(() => ({
  mockNow: { __sentinel: "Timestamp.now" },
}));

vi.mock("@/firebase/firebaseConfig", () => ({
  db: { __mock: "db" },
  auth: {},
}));

vi.mock("firebase/firestore", () => ({
  collection: vi.fn((_db: unknown, name: string) => ({
    __type: "collection",
    name,
  })),
  doc: vi.fn((_db: unknown, ...segments: string[]) => ({
    __type: "doc",
    path: segments.join("/"),
    id: segments[segments.length - 1],
  })),
  addDoc: vi.fn(),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  updateDoc: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  Timestamp: {
    now: vi.fn(() => mockNow),
  },
}));

describe("firebase/services/application > updateApplicationStatus", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("updates status to accepted with reviewedAt and no rejectionReason", async () => {
    vi.mocked(updateDoc).mockResolvedValueOnce(undefined);

    await updateApplicationStatus("app-123", "accepted");

    expect(updateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "applications/app-123" }),
      {
        status: "accepted",
        reviewedAt: mockNow,
      }
    );
  });

  it("updates status to rejected without rejectionReason when omitted", async () => {
    vi.mocked(updateDoc).mockResolvedValueOnce(undefined);

    await updateApplicationStatus("app-123", "rejected");

    expect(updateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "applications/app-123" }),
      {
        status: "rejected",
        reviewedAt: mockNow,
      }
    );
  });

  it("includes rejectionReason when status is rejected and reason is provided", async () => {
    vi.mocked(updateDoc).mockResolvedValueOnce(undefined);

    await updateApplicationStatus("app-123", "rejected", "Incomplete docs");

    expect(updateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "applications/app-123" }),
      {
        status: "rejected",
        reviewedAt: mockNow,
        rejectionReason: "Incomplete docs",
      }
    );
  });

  it("ignores rejectionReason when status is accepted", async () => {
    vi.mocked(updateDoc).mockResolvedValueOnce(undefined);

    await updateApplicationStatus("app-123", "accepted", "Ignored");

    expect(updateDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "applications/app-123" }),
      {
        status: "accepted",
        reviewedAt: mockNow,
      }
    );
  });

  it("propagates Firestore updateDoc errors", async () => {
    vi.mocked(updateDoc).mockRejectedValueOnce(new Error("permission-denied"));

    await expect(
      updateApplicationStatus("app-123", "accepted")
    ).rejects.toThrow("permission-denied");
  });
});
