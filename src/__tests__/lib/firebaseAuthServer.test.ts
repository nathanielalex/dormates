import { generateKeyPairSync, sign } from "crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearFirebaseCertCache,
  extractBearerToken,
  verifyFirebaseIdToken,
} from "@/lib/firebaseAuthServer";

const PROJECT_ID = "dormates-test";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const publicKeyPem = publicKey.export({ type: "spki", format: "pem" }).toString();

function createSignedJwt(
  payloadOverrides: Record<string, unknown> = {},
  headerOverrides: Record<string, unknown> = {},
  signingKey = privateKey
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: "RS256",
    kid: "test-kid",
    typ: "JWT",
    ...headerOverrides,
  };
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    auth_time: now - 10,
    iat: now - 10,
    exp: now + 3600,
    sub: "user-123",
    email: "student@example.com",
    ...payloadOverrides,
  };

  const headerB64 = Buffer.from(JSON.stringify(header)).toString("base64url");
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(
    "RSA-SHA256",
    Buffer.from(`${headerB64}.${payloadB64}`),
    signingKey
  ).toString("base64url");

  return `${headerB64}.${payloadB64}.${signature}`;
}

describe("firebaseAuthServer", () => {
  const originalProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const originalServerProjectId = process.env.FIREBASE_PROJECT_ID;

  beforeEach(() => {
    clearFirebaseCertCache();
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = PROJECT_ID;
    delete process.env.FIREBASE_PROJECT_ID;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ "test-kid": publicKeyPem }), {
          status: 200,
          headers: { "cache-control": "public, max-age=3600" },
        })
      )
    );
  });

  afterEach(() => {
    clearFirebaseCertCache();
    vi.unstubAllGlobals();
    if (originalProjectId === undefined) {
      delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    } else {
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = originalProjectId;
    }
    if (originalServerProjectId === undefined) {
      delete process.env.FIREBASE_PROJECT_ID;
    } else {
      process.env.FIREBASE_PROJECT_ID = originalServerProjectId;
    }
  });

  describe("extractBearerToken", () => {
    it("extracts bearer token case-insensitively and trims whitespace", () => {
      expect(extractBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
      expect(extractBearerToken("  bearer   token-123  ")).toBe("token-123");
    });

    it("returns null for missing or non-bearer authorization headers", () => {
      expect(extractBearerToken(null)).toBeNull();
      expect(extractBearerToken("")).toBeNull();
      expect(extractBearerToken("Basic abcdef")).toBeNull();
      expect(extractBearerToken("Bearer")).toBeNull();
      expect(extractBearerToken("Bearer a b")).toBeNull();
    });
  });

  describe("verifyFirebaseIdToken", () => {
    it("verifies a valid Firebase ID token and caches certs", async () => {
      const token = createSignedJwt();
      const first = await verifyFirebaseIdToken(token);
      const second = await verifyFirebaseIdToken(token);

      expect(first).toEqual({ uid: "user-123", email: "student@example.com" });
      expect(second).toEqual({ uid: "user-123", email: "student@example.com" });
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("rejects an expired token", async () => {
      const now = Math.floor(Date.now() / 1000);
      const token = createSignedJwt({ exp: now - 10 });
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "ID token has expired"
      );
    });

    it("rejects a token with wrong audience", async () => {
      const token = createSignedJwt({ aud: "other-project" });
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "Invalid token audience"
      );
    });

    it("rejects a token with wrong issuer", async () => {
      const token = createSignedJwt({
        iss: "https://securetoken.google.com/other-project",
      });
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "Invalid token issuer"
      );
    });

    it("rejects a token with non-RS256 algorithm", async () => {
      const token = createSignedJwt({}, { alg: "HS256" });
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "Unsupported token algorithm"
      );
    });

    it("rejects a token signed with a different key", async () => {
      const otherKey = generateKeyPairSync("rsa", {
        modulusLength: 2048,
      }).privateKey;
      const token = createSignedJwt({}, {}, otherKey);
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "Invalid token signature"
      );
    });

    it("throws when Firebase project ID is not configured", async () => {
      delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
      delete process.env.FIREBASE_PROJECT_ID;
      const token = createSignedJwt();
      await expect(verifyFirebaseIdToken(token)).rejects.toThrow(
        "Firebase project ID is not configured"
      );
    });
  });
});
