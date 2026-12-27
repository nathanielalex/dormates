import { verify } from "crypto";

const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const CLOCK_SKEW_SECONDS = 60;
const DEFAULT_CACHE_TTL_MS = 3600 * 1000;

export interface VerifiedFirebaseUser {
  uid: string;
  email?: string;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CertCache | null = null;

export function clearFirebaseCertCache(): void {
  certCache = null;
}

export function extractBearerToken(
  authorizationHeader: string | null
): string | null {
  if (!authorizationHeader) return null;
  const trimmed = authorizationHeader.trim();
  const match = /^Bearer\s+(\S+)$/i.exec(trimmed);
  return match ? match[1] : null;
}

function parseMaxAgeMs(cacheControl: string | null): number {
  if (!cacheControl) return DEFAULT_CACHE_TTL_MS;
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) return DEFAULT_CACHE_TTL_MS;
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0
    ? seconds * 1000
    : DEFAULT_CACHE_TTL_MS;
}

async function fetchGooglePublicCerts(
  forceRefresh = false
): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAt > now) {
    return certCache.certs;
  }

  const response = await fetch(GOOGLE_CERTS_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Firebase public certificates (${response.status})`
    );
  }

  const certs = (await response.json()) as Record<string, string>;
  const ttlMs = parseMaxAgeMs(response.headers.get("cache-control"));
  certCache = {
    certs,
    expiresAt: now + ttlMs,
  };
  return certs;
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  const json = Buffer.from(segment, "base64url").toString("utf8");
  const parsed: unknown = JSON.parse(json);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid JWT segment");
  }
  return parsed as Record<string, unknown>;
}

export async function verifyFirebaseIdToken(
  token: string
): Promise<VerifiedFirebaseUser> {
  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error("Firebase project ID is not configured");
  }

  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    throw new Error("Malformed ID token");
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson(headerB64);

  if (header.alg !== "RS256") {
    throw new Error("Unsupported token algorithm");
  }

  if (typeof header.kid !== "string" || header.kid.length === 0) {
    throw new Error("Missing token key ID");
  }

  const payload = decodeBase64UrlJson(payloadB64);
  const now = Math.floor(Date.now() / 1000);

  if (typeof payload.exp !== "number" || payload.exp <= now) {
    throw new Error("ID token has expired");
  }

  if (
    typeof payload.iat !== "number" ||
    payload.iat > now + CLOCK_SKEW_SECONDS
  ) {
    throw new Error("Invalid token issued-at time");
  }

  if (
    typeof payload.auth_time !== "number" ||
    payload.auth_time > now + CLOCK_SKEW_SECONDS
  ) {
    throw new Error("Invalid token auth_time");
  }

  if (payload.aud !== projectId) {
    throw new Error("Invalid token audience");
  }

  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error("Invalid token issuer");
  }

  if (
    typeof payload.sub !== "string" ||
    payload.sub.length === 0 ||
    payload.sub.length > 128
  ) {
    throw new Error("Invalid token subject");
  }

  const hadCachedCerts = certCache !== null;
  let certs = await fetchGooglePublicCerts(false);
  let cert = certs[header.kid];

  if (!cert && hadCachedCerts) {
    certs = await fetchGooglePublicCerts(true);
    cert = certs[header.kid];
  }

  if (!cert) {
    throw new Error("Unknown token signing key");
  }

  const signedContent = Buffer.from(`${headerB64}.${payloadB64}`);
  const signature = Buffer.from(signatureB64, "base64url");

  const isValidSignature = verify("RSA-SHA256", signedContent, cert, signature);
  if (!isValidSignature) {
    throw new Error("Invalid token signature");
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
  };
}
