import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SEC,
  createAdminSessionToken,
  resolveAdminIdentity,
  timingSafeStringEqual,
} from "../lib/auth";
import { logEvent } from "../lib/logger";

const LoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

// Simple per-isolate rate limiter for brute-force protection
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export const authRoutes = new Hono<AppEnv>();

// GET /api/auth/me
authRoutes.get("/me", async (c) => {
  const identity = await resolveAdminIdentity(c.req.raw, c.env);
  if (!identity.authenticated) {
    return c.json({ authenticated: false }, 200);
  }
  return c.json({
    authenticated: true,
    email: identity.email,
    method: identity.method,
  });
});

// POST /api/auth/login
authRoutes.post("/login", async (c) => {
  const ip =
    c.req.header("CF-Connecting-IP") ||
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local";

  if (!checkLoginRateLimit(ip)) {
    return c.json(
      { error: "Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit." },
      429,
    );
  }

  const body = await c.req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: parsed.error.issues[0]?.message || "Email dan password tidak valid" },
      400,
    );
  }

  const env = c.env as Env & {
    ADMIN_EMAIL?: string;
    ADMIN_PASSWORD?: string;
    ADMIN_SESSION_SECRET?: string;
  };

  if (!env.ADMIN_PASSWORD || !env.ADMIN_PASSWORD.trim()) {
    logEvent("error", "admin_password_not_configured", {
      requestId: c.get("requestId"),
    });
    return c.json(
      { error: "ADMIN_PASSWORD belum dikonfigurasi di Cloudflare Workers secret." },
      500,
    );
  }

  let expectedEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!expectedEmail) {
    const row = await c.env.DB.prepare(
      "SELECT contact_email FROM profile_settings WHERE id = 1",
    ).first<{ contact_email: string | null }>();
    expectedEmail = row?.contact_email?.trim().toLowerCase() || "";
  }

  const inputEmail = parsed.data.email.trim().toLowerCase();
  const emailOk = expectedEmail.length > 0 && (await timingSafeStringEqual(inputEmail, expectedEmail));
  const passwordOk = await timingSafeStringEqual(
    parsed.data.password,
    env.ADMIN_PASSWORD.trim(),
  );

  if (!emailOk || !passwordOk) {
    logEvent("warn", "admin_login_failed", {
      requestId: c.get("requestId"),
      ip,
    });
    return c.json({ error: "Email atau password salah." }, 401);
  }

  const token = await createAdminSessionToken(env, expectedEmail);
  const isHttps = new URL(c.req.url).protocol === "https:";
  const cookieParts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${ADMIN_SESSION_TTL_SEC}`,
  ];
  if (isHttps) cookieParts.push("Secure");

  c.header("Set-Cookie", cookieParts.join("; "));
  logEvent("info", "admin_login_success", {
    requestId: c.get("requestId"),
    email: expectedEmail,
  });

  return c.json({ ok: true, email: expectedEmail });
});

// POST /api/auth/logout
authRoutes.post("/logout", (c) => {
  const isHttps = new URL(c.req.url).protocol === "https:";
  const cookieParts = [
    `${ADMIN_SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isHttps) cookieParts.push("Secure");
  c.header("Set-Cookie", cookieParts.join("; "));
  return c.json({ ok: true });
});
