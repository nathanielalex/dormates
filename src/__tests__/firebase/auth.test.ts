import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type UserCredential,
} from "firebase/auth";
import { getDoc, setDoc } from "firebase/firestore";
import {
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleOwner,
  signOutUser,
  signUpWithEmail,
  signUpWithEmailOwner,
  verifyPhoneCode,
} from "@/firebase/auth";

const { mockServerTimestamp } = vi.hoisted(() => ({
  mockServerTimestamp: { __sentinel: "serverTimestamp" },
}));

vi.mock("@/firebase/firebaseConfig", () => ({
  auth: { __mock: "auth" },
  db: { __mock: "db" },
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

vi.mock("firebase/auth", () => {
  class MockGoogleAuthProvider {}
  return {
    createUserWithEmailAndPassword: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signInWithPopup: vi.fn(),
    signInWithPhoneNumber: vi.fn(),
    RecaptchaVerifier: vi.fn(),
    GoogleAuthProvider: MockGoogleAuthProvider,
    signOut: vi.fn(),
  };
});

function makeCredential(userOverrides: Record<string, unknown>): UserCredential {
  return {
    user: {
      uid: "user-123",
      email: "student@example.com",
      displayName: "Alex",
      photoURL: "https://example.com/avatar.png",
      phoneNumber: null,
      ...userOverrides,
    },
  } as unknown as UserCredential;
}

describe("firebase/auth", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("signUpWithEmail", () => {
    it("creates a default student profile and returns UserCredential", async () => {
      const cred = makeCredential({ uid: "stu-1", email: "stu@example.com" });
      vi.mocked(createUserWithEmailAndPassword).mockResolvedValueOnce(cred);
      vi.mocked(setDoc).mockResolvedValueOnce(undefined);

      const res = await signUpWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/stu-1" }),
        expect.objectContaining({
          email: "stu@example.com",
          role: "student",
          createdAt: mockServerTimestamp,
        })
      );
    });

    it("returns error and skips setDoc when Firebase Auth fails", async () => {
      const authError = new Error("email-already-in-use");
      vi.mocked(createUserWithEmailAndPassword).mockRejectedValueOnce(
        authError
      );

      const res = await signUpWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: null, error: authError });
      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe("signUpWithEmailOwner", () => {
    it("creates a default owner profile and returns UserCredential", async () => {
      const cred = makeCredential({
        uid: "own-1",
        email: "owner@example.com",
        photoURL: null,
      });
      vi.mocked(createUserWithEmailAndPassword).mockResolvedValueOnce(cred);
      vi.mocked(setDoc).mockResolvedValueOnce(undefined);

      const res = await signUpWithEmailOwner("owner@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/own-1" }),
        expect.objectContaining({
          email: "owner@example.com",
          role: "owner",
          companyName: "",
          contactNumber: "",
          createdAt: mockServerTimestamp,
        })
      );
    });
  });

  describe("signInWithEmail", () => {
    it("returns UserCredential on success without calling setDoc", async () => {
      const cred = makeCredential({});
      vi.mocked(signInWithEmailAndPassword).mockResolvedValueOnce(cred);

      const res = await signInWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(setDoc).not.toHaveBeenCalled();
    });

    it("returns error when signInWithEmailAndPassword rejects", async () => {
      const err = new Error("wrong-password");
      vi.mocked(signInWithEmailAndPassword).mockRejectedValueOnce(err);

      const res = await signInWithEmail("stu@example.com", "bad");
      expect(res).toEqual({ result: null, error: err });
    });
  });

  describe("signInWithGoogle", () => {
    it("creates a default student profile using Google displayName and photoURL when user doc is missing", async () => {
      const cred = makeCredential({
        uid: "g-1",
        email: "g@example.com",
        displayName: "Grace",
        photoURL: "https://lh3.googleusercontent.com/a.png",
      });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => false,
      } as never);
      vi.mocked(setDoc).mockResolvedValueOnce(undefined);

      const res = await signInWithGoogle();

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/g-1" })
      );
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/g-1" }),
        expect.objectContaining({
          email: "g@example.com",
          name: "Grace",
          profilePictureUrl: "https://lh3.googleusercontent.com/a.png",
          role: "student",
          createdAt: mockServerTimestamp,
        })
      );
    });

    it("preserves existing user profile fields on re-login instead of calling setDoc", async () => {
      const cred = makeCredential({ uid: "g-2", email: "g2@example.com" });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => true,
      } as never);

      const res = await signInWithGoogle();

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/g-2" })
      );
      expect(setDoc).not.toHaveBeenCalled();
    });

    it("returns error and does not call setDoc when getDoc rejects", async () => {
      const cred = makeCredential({ uid: "g-3", email: "g3@example.com" });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(getDoc).mockRejectedValueOnce(new Error("firestore-down"));

      const res = await signInWithGoogle();

      expect(res.result).toBeNull();
      expect(res.error).toBeInstanceOf(Error);
      expect(res.error?.message).toBe("Failed to ensure user document.");
      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe("signInWithGoogleOwner", () => {
    it("creates a default owner profile on sign-in when user doc is missing", async () => {
      const cred = makeCredential({
        uid: "go-1",
        email: "go@example.com",
      });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => false,
      } as never);
      vi.mocked(setDoc).mockResolvedValueOnce(undefined);

      const res = await signInWithGoogleOwner();

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/go-1" })
      );
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/go-1" }),
        expect.objectContaining({
          email: "go@example.com",
          role: "owner",
          createdAt: mockServerTimestamp,
        })
      );
    });

    it("preserves existing owner profile fields on re-login instead of calling setDoc", async () => {
      const cred = makeCredential({
        uid: "go-2",
        email: "go2@example.com",
      });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => true,
      } as never);

      const res = await signInWithGoogleOwner();

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/go-2" })
      );
      expect(setDoc).not.toHaveBeenCalled();
    });

    it("returns error when popup fails", async () => {
      const popupError = new Error("popup-closed-by-user");
      vi.mocked(signInWithPopup).mockRejectedValueOnce(popupError);

      const res = await signInWithGoogleOwner();

      expect(res).toEqual({ result: null, error: popupError });
      expect(getDoc).not.toHaveBeenCalled();
      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe("verifyPhoneCode", () => {
    it("creates a default student profile when phoneNumber is present and user doc is missing", async () => {
      const cred = makeCredential({
        uid: "ph-1",
        email: null,
        phoneNumber: "+628123456789",
        displayName: null,
        photoURL: null,
      });
      const confirmationResult = {
        confirm: vi.fn().mockResolvedValueOnce(cred),
      } as unknown as ConfirmationResult;
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => false,
      } as never);
      vi.mocked(setDoc).mockResolvedValueOnce(undefined);

      const res = await verifyPhoneCode(confirmationResult, "123456");

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/ph-1" })
      );
      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/ph-1" }),
        expect.objectContaining({
          email: "",
          role: "student",
          createdAt: mockServerTimestamp,
        })
      );
    });

    it("preserves existing user profile fields on re-login instead of calling setDoc", async () => {
      const cred = makeCredential({
        uid: "ph-2",
        email: null,
        phoneNumber: "+628123456789",
        displayName: null,
        photoURL: null,
      });
      const confirmationResult = {
        confirm: vi.fn().mockResolvedValueOnce(cred),
      } as unknown as ConfirmationResult;
      vi.mocked(getDoc).mockResolvedValueOnce({
        exists: () => true,
      } as never);

      const res = await verifyPhoneCode(confirmationResult, "123456");

      expect(res).toEqual({ result: cred, error: null });
      expect(getDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: "users/ph-2" })
      );
      expect(setDoc).not.toHaveBeenCalled();
    });

    it("returns error and does not call setDoc when getDoc rejects", async () => {
      const cred = makeCredential({
        uid: "ph-3",
        email: null,
        phoneNumber: "+628123456789",
        displayName: null,
        photoURL: null,
      });
      const confirmationResult = {
        confirm: vi.fn().mockResolvedValueOnce(cred),
      } as unknown as ConfirmationResult;
      vi.mocked(getDoc).mockRejectedValueOnce(new Error("firestore-down"));

      const res = await verifyPhoneCode(confirmationResult, "123456");

      expect(res.result).toBeNull();
      expect(res.error).toBeInstanceOf(Error);
      expect(res.error?.message).toBe("Failed to ensure user document.");
      expect(setDoc).not.toHaveBeenCalled();
    });

    it("returns error when code confirmation fails", async () => {
      const codeError = new Error("invalid-verification-code");
      const confirmationResult = {
        confirm: vi.fn().mockRejectedValueOnce(codeError),
      } as unknown as ConfirmationResult;

      const res = await verifyPhoneCode(confirmationResult, "000000");

      expect(res).toEqual({ result: null, error: codeError });
      expect(getDoc).not.toHaveBeenCalled();
      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe("signOutUser", () => {
    it("calls Firebase signOut with auth instance", async () => {
      vi.mocked(signOut).mockResolvedValueOnce();

      await signOutUser();

      expect(signOut).toHaveBeenCalledTimes(1);
    });
  });

  describe("sendPasswordReset", () => {
    it("trims email and calls Firebase sendPasswordResetEmail", async () => {
      vi.mocked(sendPasswordResetEmail).mockResolvedValueOnce();

      const res = await sendPasswordReset("  student@example.com  ");

      expect(res).toEqual({ error: null });
      expect(sendPasswordResetEmail).toHaveBeenCalledWith(
        expect.objectContaining({ __mock: "auth" }),
        "student@example.com"
      );
    });

    it("returns validation error without calling Firebase when email is empty or whitespace", async () => {
      const res = await sendPasswordReset("   ");

      expect(res.error).toBeInstanceOf(Error);
      expect(res.error?.message).toBe("Please enter a valid email address.");
      expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it("propagates Firebase sendPasswordResetEmail errors", async () => {
      const resetErr = new Error("auth/user-not-found");
      vi.mocked(sendPasswordResetEmail).mockRejectedValueOnce(resetErr);

      const res = await sendPasswordReset("missing@example.com");

      expect(res).toEqual({ error: resetErr });
    });
  });
});
