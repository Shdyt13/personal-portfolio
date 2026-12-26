import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "../types";
import { logEvent } from "./logger";

interface JwkKey extends JsonWebKey {
  kid?: string;
}

interface AccessCertsResponse {
  keys?: JwkKey[];
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface JwtPayload {
  aud?: string | string[];
  exp?: number;
  email?: string;
  iss?: string;
}

interface SessionPayload {
  email: string;
  iat: number;
  exp: number;
}

export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToUint8Array(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJsonSegment<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

export function parseCookieValue(
  cookieHeader: string | undefined,
  name: string,
): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function getSessionSecret(env: Env & { ADMIN_SESSION_SECRET?: string; ADMIN_PASSWORD?: string }): string | null {
  if (env.ADMIN_SESSION_SECRET && env.ADMIN_SESSION_SECRET.trim().length >= 16) {
    return env.ADMIN_SESSION_SECRET.trim();
  }
  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length > 0) {
    return `${env.ADMIN_PASSWORD.trim()}::portfolio-cms-session-key-v1`;
  }
  return null;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const keyBytes = new TextEncoder().encode(secret);
  return crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function createAdminSessionToken(
  env: Env & { ADMIN_SESSION_SECRET?: string; ADMIN_PASSWORD?: string },
  email: string,
): Promise<string> {
  const secret = getSessionSecret(env);
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET atau ADMIN_PASSWORD belum dikonfigurasi");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    email,
    iat: now,
    exp: now + ADMIN_SESSION_TTL_SEC,
  };
  const payloadB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64),
  );
  const sigB64 = base64UrlEncode(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminSessionToken(
  env: Env & { ADMIN_SESSION_SECRET?: string; ADMIN_PASSWORD?: string },
  token: string,
): Promise<{ valid: true; email: string } | { valid: false; reason: string }> {
  const secret = getSessionSecret(env);
  if (!secret) return { valid: false, reason: "Missing session secret" };

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false, reason: "Malformed session token" };

  const [payloadB64, sigB64] = parts;
  let signature: Uint8Array<ArrayBuffer>;
  try {
    signature = base64UrlToUint8Array(sigB64);
  } catch {
    return { valid: false, reason: "Invalid signature encoding" };
  }

  const key = await importHmacKey(secret);
  const verified = await crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    new TextEncoder().encode(payloadB64),
  );
  if (!verified) return { valid: false, reason: "Invalid session signature" };

  let payload: SessionPayload;
  try {
    payload = decodeJsonSegment<SessionPayload>(payloadB64);
  } catch {
    return { valid: false, reason: "Malformed session payload" };
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= now || !payload.email) {
    return { valid: false, reason: "Session expired" };
  }

  return { valid: true, email: payload.email };
}

async function verifyCloudflareAccessJwt(
  token: string,
  teamDomain: string,
  expectedAud: string,
): Promise<{ valid: true; email?: string } | { valid: false; reason: string }> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { valid: false, reason: "Malformed JWT" };
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: JwtHeader;
  let payload: JwtPayload;
  try {
    header = decodeJsonSegment<JwtHeader>(headerB64);
    payload = decodeJsonSegment<JwtPayload>(payloadB64);
  } catch {
    return { valid: false, reason: "Unable to decode JWT segments" };
  }

  if (header.alg !== "RS256" || !header.kid) {
    return { valid: false, reason: "Unsupported JWT algorithm or missing kid" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) {
    return { valid: false, reason: "JWT expired" };
  }

  const audiences = Array.isArray(payload.aud)
    ? payload.aud
    : payload.aud
      ? [payload.aud]
      : [];
  if (!audiences.includes(expectedAud)) {
    return { valid: false, reason: "JWT audience mismatch" };
  }

  const normalizedDomain = teamDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const certsUrl = `https://${normalizedDomain}/cdn-cgi/access/certs`;

  const certsRes = await fetch(certsUrl, {
    cf: { cacheTtl: 300, cacheEverything: true },
  });
  if (!certsRes.ok) {
    return { valid: false, reason: "Failed to fetch Cloudflare Access certs" };
  }

  const certs = (await certsRes.json()) as AccessCertsResponse;
  const matchingKey = certs.keys?.find((k) => k.kid === header.kid);
  if (!matchingKey) {
    return { valid: false, reason: "Signing key not found in JWKS" };
  }

  const cryptoKey = await crypto.subtle.importKey(
    "jwk",
    matchingKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );

  const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signature = base64UrlToUint8Array(signatureB64);

  const verified = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    signature,
    signingInput,
  );

  if (!verified) {
    return { valid: false, reason: "Invalid JWT signature" };
  }

  return { valid: true, email: payload.email };
}

export async function resolveAdminIdentity(
  req: Request,
  env: Env & { ADMIN_SESSION_SECRET?: string; ADMIN_PASSWORD?: string },
): Promise<{ authenticated: true; email: string; method: "cloudflare-access" | "session" } | { authenticated: false }> {
  // 1. Cloudflare Access JWT (if present & configured)
  const jwt = req.headers.get("Cf-Access-Jwt-Assertion");
  if (jwt && env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD) {
    const result = await verifyCloudflareAccessJwt(
      jwt,
      env.CF_ACCESS_TEAM_DOMAIN,
      env.CF_ACCESS_AUD,
    );
    if (result.valid) {
      return {
        authenticated: true,
        email: result.email ?? "authenticated-admin",
        method: "cloudflare-access",
      };
    }
  }

  // 2. Signed HttpOnly session cookie (Admin Login page)
  const cookieToken = parseCookieValue(
    req.headers.get("Cookie") ?? undefined,
    ADMIN_SESSION_COOKIE,
  );
  if (cookieToken) {
    const session = await verifyAdminSessionToken(env, cookieToken);
    if (session.valid) {
      return {
        authenticated: true,
        email: session.email,
        method: "session",
      };
    }
  }

  return { authenticated: false };
}

export const requireAdminAccess: MiddlewareHandler<AppEnv> = async (c, next) => {
  const identity = await resolveAdminIdentity(c.req.raw, c.env);
  if (identity.authenticated) {
    c.set("adminEmail", identity.email);
    await next();
    return;
  }

  logEvent("warn", "admin_auth_rejected", {
    requestId: c.get("requestId"),
    path: c.req.path,
  });
  return c.json({ error: "Unauthorized: Silakan login sebagai admin terlebih dahulu" }, 401);
};
