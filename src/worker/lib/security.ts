interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

export async function verifyTurnstileToken(
  token: string | undefined,
  secretKey: string | undefined,
  remoteIp: string | null,
  environment: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!secretKey) {
    if (environment === "development") {
      return { ok: true };
    }
    return { ok: false, error: "Turnstile secret key not configured" };
  }

  if (!token) {
    return { ok: false, error: "Verifikasi keamanan (Turnstile) wajib diisi" };
  }

  const body = new URLSearchParams();
  body.set("secret", secretKey);
  body.set("response", token);
  if (remoteIp) {
    body.set("remoteip", remoteIp);
  }

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body,
    },
  );

  if (!res.ok) {
    return { ok: false, error: "Gagal memverifikasi Turnstile" };
  }

  const data = (await res.json()) as TurnstileVerifyResponse;
  if (!data.success) {
    return {
      ok: false,
      error: `Verifikasi Turnstile gagal (${(data["error-codes"] ?? []).join(", ")})`,
    };
  }

  return { ok: true };
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Per-isolate sliding window check (10 requests per 10 minutes per IP)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

export function checkContactRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return false;
  }

  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}
