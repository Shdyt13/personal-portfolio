import { logEvent } from "./logger";

type TranslateEnv = Env;

const ID_MARKERS = new Set([
  "saya",
  "yang",
  "dan",
  "untuk",
  "dengan",
  "pada",
  "dari",
  "ini",
  "adalah",
  "dalam",
  "sebagai",
  "berbasis",
  "pengembangan",
  "sistem",
  "aplikasi",
  "layanan",
  "proyek",
  "menggunakan",
  "secara",
  "cepat",
  "membangun",
  "merancang",
  "solusi",
  "terukur",
  "siap",
  "produksi",
  "klien",
  "riset",
  "otomatis",
  "tidak",
  "bisa",
  "atau",
  "serta",
  "terhadap",
  "melalui",
  "bagi",
  "akan",
  "telah",
  "sudah",
  "juga",
  "lebih",
  "sangat",
  "tentang",
  "perangkat",
  "lunak",
  "dokumen",
  "pengelolaan",
  "membantu",
  "ringkasan",
  "portofolio",
]);

const EN_MARKERS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "this",
  "that",
  "using",
  "built",
  "build",
  "building",
  "designing",
  "scalable",
  "software",
  "systems",
  "applications",
  "application",
  "services",
  "service",
  "projects",
  "project",
  "development",
  "engineering",
  "management",
  "solution",
  "solutions",
  "focused",
  "focus",
  "experience",
  "crafted",
  "attention",
  "high",
  "fast",
  "across",
  "every",
  "our",
  "my",
  "i'm",
  "am",
  "is",
  "are",
  "into",
  "helping",
  "powered",
  "modern",
  "graduate",
  "previously",
  "interned",
  "shipping",
  "measurable",
  "secure",
]);

export function detectLanguage(text: string): "id" | "en" {
  const words = text
    .toLowerCase()
    .replace(/[^a-z'\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let idScore = 0;
  let enScore = 0;

  for (const w of words) {
    if (ID_MARKERS.has(w)) idScore += 1;
    if (EN_MARKERS.has(w)) enScore += 1;
  }

  return enScore > idScore ? "en" : "id";
}

async function translateViaGoogleFallback(
  text: string,
  from: "id" | "en",
  to: "id" | "en",
): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown[];
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const segments = (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
    return segments.trim() || null;
  } catch {
    return null;
  }
}

export async function translateText(
  env: TranslateEnv,
  text: string,
  from: "id" | "en",
  to: "id" | "en",
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || from === to) return trimmed;

  // 1. Primary: Cloudflare Workers AI (M2M100 neural translation)
  if (env.AI) {
    try {
      const result = await env.AI.run("@cf/meta/m2m100-1.2b", {
        text: trimmed,
        source_lang: from === "id" ? "indonesian" : "english",
        target_lang: to === "id" ? "indonesian" : "english",
      });
      if (
        result &&
        typeof result === "object" &&
        "translated_text" in result &&
        typeof result.translated_text === "string" &&
        result.translated_text.trim()
      ) {
        return result.translated_text.trim();
      }
    } catch (err) {
      logEvent("warn", "workers_ai_translate_failed", {
        from,
        to,
        error: String(err),
      });
    }
  }

  // 2. Fallback: public Google Translate endpoint
  const fallback = await translateViaGoogleFallback(trimmed, from, to);
  if (fallback) return fallback;

  // 3. Safe fallback: keep original text so Admin save never fails
  return trimmed;
}

export async function resolveBilingualText(
  env: TranslateEnv,
  inputText: string | null | undefined,
  explicitEn: string | null | undefined,
  existingId?: string | null,
  existingEn?: string | null,
): Promise<{ id: string | null; en: string | null }> {
  const raw = inputText?.trim() || "";
  if (!raw) {
    return { id: null, en: null };
  }

  // If caller explicitly supplied a distinct English translation (e.g. avatar/featured tabs), preserve it
  if (explicitEn && explicitEn.trim()) {
    return { id: raw, en: explicitEn.trim() };
  }

  // Skip re-translating if the text didn't change from existing stored ID or EN value
  if (
    existingId &&
    existingEn &&
    (raw === existingId.trim() || raw === existingEn.trim())
  ) {
    return { id: existingId, en: existingEn };
  }

  const detected = detectLanguage(raw);
  if (detected === "en") {
    const translatedId = await translateText(env, raw, "en", "id");
    return { id: translatedId, en: raw };
  } else {
    const translatedEn = await translateText(env, raw, "id", "en");
    return { id: raw, en: translatedEn };
  }
}
