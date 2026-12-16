import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDoc, setDoc } from "firebase/firestore";
import { createUserIfNotExists } from "@/firebase/services/users";
import type { StudentData } from "@/types/user";

const { mockServerTimestamp } = vi.hoisted(() => ({
  mockServerTimestamp: { __sentinel: "serverTimestamp" },
}));

vi.mock("@/firebase/firebaseConfig", () => ({
  db: { __mock: "db" },
  auth: {},
}));

vi.mock("firebase/firestore", () => ({
  doc: vi.fn((_db: unknown, ...segments: string[]) => ({
    __type: "doc",
    path: segments.join("/"),
    id: segments[segments.length - 1],
  })),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: vi.fn(() => mockServerTimestamp),
}));

const baseStudentData: Omit<StudentData, "createdAt"> = {
  email: "student@example.edu",
  name: "Test Student",
  profilePictureUrl: "https://example.com/avatar.png",
  role: "student",
  university: "",
  major: "",
  hometown: "",
  housingPreferences: {
    maxBudget: 0,
    leaseDuration: 0,
    roomType: "Private",
  },
  lifestylePreferences: {
    smoking: "No",
    pets: "No",
    quietHours: "10 PM - 8 AM",
  },
};

describe("firebase/services/users > createUserIfNotExists", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns false and does not call setDoc when the user document already exists", async () => {
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => true,
    } as never);

    const created = await createUserIfNotExists("user-123", baseStudentData);

    expect(created).toBe(false);
    expect(getDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "users/user-123" })
    );
    expect(setDoc).not.toHaveBeenCalled();
  });

  it("returns true and calls setDoc with serverTimestamp when the user document does not exist", async () => {
    vi.mocked(getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as never);
    vi.mocked(setDoc).mockResolvedValueOnce(undefined);

    const created = await createUserIfNotExists("user-123", baseStudentData);

    expect(created).toBe(true);
    expect(setDoc).toHaveBeenCalledWith(
      expect.objectContaining({ path: "users/user-123" }),
      {
        ...baseStudentData,
        createdAt: mockServerTimestamp,
      }
    );
  });

  it("rejects with an error and does not call setDoc when getDoc rejects", async () => {
    vi.mocked(getDoc).mockRejectedValueOnce(new Error("permission-denied"));

    await expect(
      createUserIfNotExists("user-123", baseStudentData)
    ).rejects.toThrow("Failed to ensure user document.");

    expect(setDoc).not.toHaveBeenCalled();
  });
});
