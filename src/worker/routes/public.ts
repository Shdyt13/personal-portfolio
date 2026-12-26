import { Hono } from "hono";
import { ContactFormSchema } from "../../shared/types";
import type {
  CareerEntry,
  Certification,
  ResearchPublication,
  Skill,
} from "../../shared/types";
import type { AppEnv } from "../types";
import {
  attachSkillsToProjects,
  mapProfileRow,
  mapServiceRow,
  type RawProfileRow,
  type RawProjectRow,
  type RawServiceRow,
} from "../lib/db";
import { dispatchContactEmail } from "../lib/email";
import { logEvent } from "../lib/logger";
import { checkContactRateLimit, verifyTurnstileToken } from "../lib/security";

export const publicRoutes = new Hono<AppEnv>();

// GET /api/public/profile
publicRoutes.get("/public/profile", async (c) => {
  const db = c.env.DB;

  const [
    profileRow,
    skillsRes,
    featuredProjectsRes,
    careerRes,
    researchRes,
    certificationsRes,
    servicesRes,
  ] = await Promise.all([
    db.prepare("SELECT * FROM profile_settings WHERE id = 1").first<RawProfileRow>(),
    db
      .prepare(
        "SELECT * FROM skills WHERE is_visible = 1 ORDER BY category ASC, sort_order ASC, name ASC",
      )
      .all<Skill>(),
    db
      .prepare(
        "SELECT * FROM projects WHERE status = 'published' AND is_featured = 1 ORDER BY featured_order ASC, created_at DESC",
      )
      .all<RawProjectRow>(),
    db
      .prepare(
        "SELECT * FROM career_entries WHERE is_visible = 1 ORDER BY sort_order ASC, id DESC",
      )
      .all<CareerEntry>(),
    db
      .prepare(
        "SELECT * FROM research_publications WHERE is_visible = 1 ORDER BY sort_order ASC, year DESC",
      )
      .all<ResearchPublication>(),
    db
      .prepare(
        "SELECT * FROM certifications WHERE is_visible = 1 ORDER BY sort_order ASC, issued_date DESC",
      )
      .all<Certification>(),
    db
      .prepare(
        "SELECT * FROM services WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC",
      )
      .all<RawServiceRow>(),
  ]);

  if (!profileRow) {
    return c.json({ error: "Profile belum diinisialisasi" }, 404);
  }

  const featuredProjects = await attachSkillsToProjects(
    db,
    featuredProjectsRes.results,
  );

  return c.json({
    profile: mapProfileRow(profileRow, false),
    skills: skillsRes.results,
    featured_projects: featuredProjects,
    career_entries: careerRes.results,
    research_publications: researchRes.results,
    certifications: certificationsRes.results,
    services: servicesRes.results.map(mapServiceRow),
    turnstile_site_key: c.env.TURNSTILE_SITE_KEY || null,
  });
});

// GET /api/public/projects?category=...&skill=...
publicRoutes.get("/public/projects", async (c) => {
  const db = c.env.DB;
  const category = c.req.query("category")?.trim();
  const skill = c.req.query("skill")?.trim();

  let sql = "SELECT DISTINCT p.* FROM projects p";
  const conditions: string[] = ["p.status = 'published'"];
  const params: unknown[] = [];

  if (skill) {
    sql +=
      " JOIN project_skills ps ON ps.project_id = p.id JOIN skills s ON s.id = ps.skill_id";
    conditions.push("LOWER(s.name) = LOWER(?)");
    params.push(skill);
  }

  if (category) {
    conditions.push("LOWER(p.category) = LOWER(?)");
    params.push(category);
  }

  sql += ` WHERE ${conditions.join(" AND ")} ORDER BY p.is_featured DESC, p.featured_order ASC, p.created_at DESC`;

  const result = await db
    .prepare(sql)
    .bind(...params)
    .all<RawProjectRow>();

  const projects = await attachSkillsToProjects(db, result.results);
  return c.json({ projects });
});

// GET /api/public/projects/:slug
publicRoutes.get("/public/projects/:slug", async (c) => {
  const db = c.env.DB;
  const slug = c.req.param("slug");

  const row = await db
    .prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'")
    .bind(slug)
    .first<RawProjectRow>();

  if (!row) {
    return c.json({ error: "Proyek tidak ditemukan" }, 404);
  }

  const [project] = await attachSkillsToProjects(db, [row]);
  return c.json({ project });
});

// POST /api/contact
publicRoutes.post("/contact", async (c) => {
  const clientIp =
    c.req.header("CF-Connecting-IP") ||
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown";

  if (!checkContactRateLimit(clientIp)) {
    return c.json(
      { error: "Terlalu banyak permintaan. Silakan coba beberapa menit lagi." },
      429,
    );
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Payload JSON tidak valid" }, 400);
  }

  const parsed = ContactFormSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "Validasi form gagal",
        details: parsed.error.flatten().fieldErrors,
      },
      400,
    );
  }

  // Honeypot check: silently accept to avoid tipping off bots
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    logEvent("warn", "contact_honeypot_triggered", {
      requestId: c.get("requestId"),
      ip: clientIp,
    });
    return c.json({ ok: true, status: "accepted" });
  }

  const turnstile = await verifyTurnstileToken(
    parsed.data.turnstile_token,
    c.env.TURNSTILE_SECRET_KEY,
    clientIp === "unknown" ? null : clientIp,
    c.env.ENVIRONMENT,
  );
  if (!turnstile.ok) {
    return c.json({ error: turnstile.error || "Verifikasi bot gagal" }, 400);
  }

  const db = c.env.DB;
  const profile = await db
    .prepare("SELECT contact_email FROM profile_settings WHERE id = 1")
    .first<{ contact_email: string }>();

  if (!profile?.contact_email) {
    return c.json({ error: "Email tujuan belum dikonfigurasi" }, 500);
  }

  // Simpan pesan terlebih dahulu ke D1 (email_status = 'pending')
  const inserted = await db
    .prepare(
      `INSERT INTO contact_messages (sender_name, sender_email, topic, message, email_status)
       VALUES (?, ?, ?, ?, 'pending')`,
    )
    .bind(
      parsed.data.sender_name,
      parsed.data.sender_email,
      parsed.data.topic,
      parsed.data.message,
    )
    .run();

  const messageId = Number(inserted.meta.last_row_id);

  // Kirim email & perbarui status di D1
  const delivery = await dispatchContactEmail({
    apiKey: c.env.RESEND_API_KEY,
    fromAddress: c.env.EMAIL_FROM,
    toEmail: profile.contact_email,
    senderName: parsed.data.sender_name,
    senderEmail: parsed.data.sender_email,
    topic: parsed.data.topic,
    message: parsed.data.message,
  });

  const nextStatus = delivery.sent ? "sent" : "failed";
  await db
    .prepare(
      "UPDATE contact_messages SET email_status = ?, error_note = ? WHERE id = ?",
    )
    .bind(nextStatus, delivery.errorNote, messageId)
    .run();

  logEvent(delivery.sent ? "info" : "warn", "contact_message_processed", {
    requestId: c.get("requestId"),
    messageId,
    emailStatus: nextStatus,
  });

  return c.json(
    {
      ok: true,
      id: messageId,
      email_status: nextStatus,
      message: delivery.sent
        ? "Pesan berhasil dikirim."
        : "Pesan Anda telah tersimpan aman di sistem kami.",
    },
    201,
  );
});
