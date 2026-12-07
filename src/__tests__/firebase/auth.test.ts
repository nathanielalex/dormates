import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type UserCredential,
} from "firebase/auth";
import {
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleOwner,
  signOutUser,
  signUpWithEmail,
  signUpWithEmailOwner,
  verifyPhoneCode,
} from "@/firebase/auth";
import { createUser } from "@/firebase/services/users";

vi.mock("@/firebase/firebaseConfig", () => ({
  auth: { __mock: "auth" },
  db: {},
}));

vi.mock("@/firebase/services/users", () => ({
  createUser: vi.fn(),
}));

vi.mock("firebase/auth", () => {
  class MockGoogleAuthProvider {}
  return {
    createUserWithEmailAndPassword: vi.fn(),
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
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("signUpWithEmail", () => {
    it("creates a default student profile and returns UserCredential", async () => {
      const cred = makeCredential({ uid: "stu-1", email: "stu@example.com" });
      vi.mocked(createUserWithEmailAndPassword).mockResolvedValueOnce(cred);
      vi.mocked(createUser).mockResolvedValueOnce();

      const res = await signUpWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).toHaveBeenCalledWith(
        "stu-1",
        expect.objectContaining({
          email: "stu@example.com",
          role: "student",
        })
      );
    });

    it("returns error and skips createUser when Firebase Auth fails", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const authError = new Error("email-already-in-use");
      vi.mocked(createUserWithEmailAndPassword).mockRejectedValueOnce(
        authError
      );

      const res = await signUpWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: null, error: authError });
      expect(createUser).not.toHaveBeenCalled();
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
      vi.mocked(createUser).mockResolvedValueOnce();

      const res = await signUpWithEmailOwner("owner@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).toHaveBeenCalledWith(
        "own-1",
        expect.objectContaining({
          email: "owner@example.com",
          role: "owner",
          companyName: "",
          contactNumber: "",
        })
      );
    });
  });

  describe("signInWithEmail", () => {
    it("returns UserCredential on success without calling createUser", async () => {
      const cred = makeCredential({});
      vi.mocked(signInWithEmailAndPassword).mockResolvedValueOnce(cred);

      const res = await signInWithEmail("stu@example.com", "secret123");

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).not.toHaveBeenCalled();
    });

    it("returns error when signInWithEmailAndPassword rejects", async () => {
      const err = new Error("wrong-password");
      vi.mocked(signInWithEmailAndPassword).mockRejectedValueOnce(err);

      const res = await signInWithEmail("stu@example.com", "bad");
      expect(res).toEqual({ result: null, error: err });
    });
  });

  describe("signInWithGoogle", () => {
    it("creates a default student profile using Google displayName and photoURL", async () => {
      const cred = makeCredential({
        uid: "g-1",
        email: "g@example.com",
        displayName: "Grace",
        photoURL: "https://lh3.googleusercontent.com/a.png",
      });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(createUser).mockResolvedValueOnce();

      const res = await signInWithGoogle();

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).toHaveBeenCalledWith(
        "g-1",
        expect.objectContaining({
          email: "g@example.com",
          name: "Grace",
          profilePictureUrl: "https://lh3.googleusercontent.com/a.png",
          role: "student",
        })
      );
    });

    it("still resolves UserCredential if createUser throws", async () => {
      vi.spyOn(console, "log").mockImplementation(() => {});
      const cred = makeCredential({ uid: "g-2", email: "g2@example.com" });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(createUser).mockRejectedValueOnce(new Error("exists"));

      const res = await signInWithGoogle();

      expect(res).toEqual({ result: cred, error: null });
    });
  });

  describe("signInWithGoogleOwner", () => {
    it("creates a default owner profile on sign-in", async () => {
      const cred = makeCredential({
        uid: "go-1",
        email: "go@example.com",
      });
      vi.mocked(signInWithPopup).mockResolvedValueOnce(cred);
      vi.mocked(createUser).mockResolvedValueOnce();

      const res = await signInWithGoogleOwner();

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).toHaveBeenCalledWith(
        "go-1",
        expect.objectContaining({
          email: "go@example.com",
          role: "owner",
        })
      );
    });

    it("returns error when popup fails", async () => {
      const popupError = new Error("popup-closed-by-user");
      vi.mocked(signInWithPopup).mockRejectedValueOnce(popupError);

      const res = await signInWithGoogleOwner();

      expect(res).toEqual({ result: null, error: popupError });
      expect(createUser).not.toHaveBeenCalled();
    });
  });

  describe("verifyPhoneCode", () => {
    it("creates a default student profile when phoneNumber is present", async () => {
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
      vi.mocked(createUser).mockResolvedValueOnce();

      const res = await verifyPhoneCode(confirmationResult, "123456");

      expect(res).toEqual({ result: cred, error: null });
      expect(createUser).toHaveBeenCalledWith(
        "ph-1",
        expect.objectContaining({
          email: "",
          role: "student",
        })
      );
    });

    it("returns error when code confirmation fails", async () => {
      const codeError = new Error("invalid-verification-code");
      const confirmationResult = {
        confirm: vi.fn().mockRejectedValueOnce(codeError),
      } as unknown as ConfirmationResult;

      const res = await verifyPhoneCode(confirmationResult, "000000");

      expect(res).toEqual({ result: null, error: codeError });
      expect(createUser).not.toHaveBeenCalled();
    });
  });

  describe("signOutUser", () => {
    it("calls Firebase signOut with auth instance", async () => {
      vi.mocked(signOut).mockResolvedValueOnce();

      await signOutUser();

      expect(signOut).toHaveBeenCalledTimes(1);
    });
  });

  describe("pending profile preservation requirements (TODO.md)", () => {
    it.todo(
      "signInWithGoogle preserves existing user profile fields on re-login instead of calling setDoc"
    );
    it.todo(
      "signInWithGoogleOwner preserves existing owner profile fields on re-login instead of calling setDoc"
    );
    it.todo(
      "verifyPhoneCode preserves existing user profile fields on re-login instead of calling setDoc"
    );
  });
});
