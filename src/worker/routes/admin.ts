import { Hono } from "hono";
import {
  CertificationInputSchema,
  ProfileUpdateSchema,
  ProjectInputSchema,
  ServiceInputSchema,
  SkillInputSchema,
} from "../../shared/types";
import type { Certification, ContactMessage, Skill } from "../../shared/types";
import type { AppEnv } from "../types";
import { requireAdminAccess } from "../lib/auth";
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
import {
  MediaTooLargeError,
  deleteMedia,
  listMedia,
  putMedia,
} from "../lib/storage";
import { resolveBilingualText } from "../lib/translate";

export const adminRoutes = new Hono<AppEnv>();

// Protect all /api/admin/* endpoints with Cloudflare Access JWT verification
adminRoutes.use("*", requireAdminAccess);

const ALLOWED_IMAGE_TYPES = new Set(["image/webp", "image/png", "image/jpeg"]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CV_BYTES = 10 * 1024 * 1024; // 10 MB

// GET /api/admin/profile
adminRoutes.get("/profile", async (c) => {
  const row = await c.env.DB.prepare(
    "SELECT * FROM profile_settings WHERE id = 1",
  ).first<RawProfileRow>();

  if (!row) {
    return c.json({ error: "Profile tidak ditemukan" }, 404);
  }

  return c.json({ profile: mapProfileRow(row, true) });
});

// PUT /api/admin/profile
adminRoutes.put("/profile", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data profil tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }

  const d = parsed.data;
  const existing = await c.env.DB.prepare(
    "SELECT headline_id, headline_en, summary_short_id, summary_short_en, summary_long_id, summary_long_en FROM profile_settings WHERE id = 1",
  ).first<{
    headline_id: string | null;
    headline_en: string | null;
    summary_short_id: string | null;
    summary_short_en: string | null;
    summary_long_id: string | null;
    summary_long_en: string | null;
  }>();

  const [headline, summaryShort, summaryLong] = await Promise.all([
    resolveBilingualText(
      c.env,
      d.headline_id,
      d.headline_en,
      existing?.headline_id,
      existing?.headline_en,
    ),
    resolveBilingualText(
      c.env,
      d.summary_short_id,
      d.summary_short_en,
      existing?.summary_short_id,
      existing?.summary_short_en,
    ),
    resolveBilingualText(
      c.env,
      d.summary_long_id,
      d.summary_long_en,
      existing?.summary_long_id,
      existing?.summary_long_en,
    ),
  ]);

  await c.env.DB.prepare(
    `UPDATE profile_settings SET
      full_name = ?,
      headline_id = ?,
      headline_en = ?,
      summary_short_id = ?,
      summary_short_en = ?,
      summary_long_id = ?,
      summary_long_en = ?,
      availability_status = ?,
      location = ?,
      avatar_alt = ?,
      avatar_scale = ?,
      avatar_offset_y = ?,
      avatar_backdrop_mode = ?,
      avatar_mask_bottom = ?,
      cv_url = ?,
      contact_email = ?,
      social_links_json = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1`,
  )
    .bind(
      d.full_name,
      headline.id ?? d.headline_id,
      headline.en,
      summaryShort.id ?? d.summary_short_id,
      summaryShort.en,
      summaryLong.id,
      summaryLong.en,
      d.availability_status,
      d.location ?? null,
      d.avatar_alt ?? null,
      d.avatar_scale,
      d.avatar_offset_y,
      d.avatar_backdrop_mode,
      d.avatar_mask_bottom,
      d.cv_url || null,
      d.contact_email,
      JSON.stringify(d.social_links),
    )
    .run();

  const updated = await c.env.DB.prepare(
    "SELECT * FROM profile_settings WHERE id = 1",
  ).first<RawProfileRow>();

  return c.json({ profile: updated ? mapProfileRow(updated, true) : null });
});

// POST /api/admin/profile/avatar
adminRoutes.post("/profile/avatar", async (c) => {
  const form = await c.req.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return c.json({ error: "File avatar wajib diunggah (field: file)" }, 400);
  }
  if (!["image/webp", "image/png"].includes(file.type)) {
    return c.json(
      { error: "Format avatar harus WebP atau PNG agar transparansi terjaga" },
      400,
    );
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return c.json({ error: "Ukuran avatar maksimal 5 MB" }, 400);
  }

  const ext = file.type === "image/png" ? "png" : "webp";
  const newKey = `profile/avatar-${Date.now()}.${ext}`;

  const current = await c.env.DB.prepare(
    "SELECT avatar_key FROM profile_settings WHERE id = 1",
  ).first<{ avatar_key: string | null }>();

  try {
    await putMedia(
      c.env,
      newKey,
      file,
      "public, max-age=31536000, immutable",
    );
  } catch (err) {
    if (err instanceof MediaTooLargeError) {
      return c.json({ error: err.message }, 400);
    }
    throw err;
  }

  await c.env.DB.prepare(
    "UPDATE profile_settings SET avatar_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  )
    .bind(newKey)
    .run();

  if (current?.avatar_key && current.avatar_key !== newKey) {
    await deleteMedia(c.env, current.avatar_key).catch((err) => {
      logEvent("warn", "old_avatar_delete_failed", {
        oldKey: current.avatar_key,
        error: String(err),
      });
    });
  }

  return c.json({ avatar_key: newKey, url: `/media/${newKey}` }, 201);
});

// POST /api/admin/profile/cv
adminRoutes.post("/profile/cv", async (c) => {
  const form = await c.req.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return c.json({ error: "File CV PDF wajib diunggah (field: file)" }, 400);
  }
  if (file.type !== "application/pdf") {
    return c.json({ error: "Format CV harus PDF (application/pdf)" }, 400);
  }
  if (file.size > MAX_CV_BYTES) {
    return c.json({ error: "Ukuran CV maksimal 10 MB" }, 400);
  }

  const newKey = `profile/cv-${Date.now()}.pdf`;
  const current = await c.env.DB.prepare(
    "SELECT cv_key FROM profile_settings WHERE id = 1",
  ).first<{ cv_key: string | null }>();

  try {
    await putMedia(c.env, newKey, file, "public, max-age=3600");
  } catch (err) {
    if (err instanceof MediaTooLargeError) {
      return c.json({ error: err.message }, 400);
    }
    throw err;
  }

  await c.env.DB.prepare(
    "UPDATE profile_settings SET cv_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  )
    .bind(newKey)
    .run();

  if (current?.cv_key && current.cv_key !== newKey) {
    await deleteMedia(c.env, current.cv_key).catch((err) => {
      logEvent("warn", "old_cv_delete_failed", {
        oldKey: current.cv_key,
        error: String(err),
      });
    });
  }

  return c.json({ cv_key: newKey, url: "/cv" }, 201);
});

// GET /api/admin/media (list media objects for Media Manager Mini)
adminRoutes.get("/media", async (c) => {
  const prefix = c.req.query("prefix")?.trim() || undefined;
  const items = await listMedia(c.env, prefix);
  return c.json({ items });
});

// DELETE /api/admin/media?key=...
adminRoutes.delete("/media", async (c) => {
  const key = c.req.query("key")?.trim();
  if (!key || key.includes("..")) {
    return c.json({ error: "Key media tidak valid" }, 400);
  }
  await deleteMedia(c.env, key);
  return c.json({ ok: true });
});

// POST /api/admin/media (general image upload for projects/gallery)
adminRoutes.post("/media", async (c) => {
  const form = await c.req.formData().catch(() => null);
  const file = form?.get("file");
  const folder = String(form?.get("folder") || "projects")
    .replace(/[^a-z0-9-_]/gi, "")
    .slice(0, 32) || "projects";

  if (!(file instanceof File)) {
    return c.json({ error: "File wajib diunggah (field: file)" }, 400);
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return c.json({ error: "Format gambar harus WebP, PNG, atau JPEG" }, 400);
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return c.json({ error: "Ukuran file maksimal 5 MB" }, 400);
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/jpeg"
        ? "jpg"
        : "webp";
  const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  try {
    await putMedia(c.env, key, file, "public, max-age=31536000, immutable");
  } catch (err) {
    if (err instanceof MediaTooLargeError) {
      return c.json({ error: err.message }, 400);
    }
    throw err;
  }

  return c.json({ key, url: `/media/${key}` }, 201);
});

// --- SKILLS CRUD ---
adminRoutes.get("/skills", async (c) => {
  const res = await c.env.DB.prepare(
    "SELECT * FROM skills ORDER BY category ASC, sort_order ASC, name ASC",
  ).all<Skill>();
  return c.json({ skills: res.results });
});

adminRoutes.post("/skills", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = SkillInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data skill tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }

  const d = parsed.data;
  try {
    const res = await c.env.DB.prepare(
      `INSERT INTO skills (name, category, level, icon_slug, sort_order, is_visible)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(d.name, d.category, d.level, d.icon_slug ?? null, d.sort_order, d.is_visible)
      .run();

    const created = await c.env.DB.prepare("SELECT * FROM skills WHERE id = ?")
      .bind(res.meta.last_row_id)
      .first<Skill>();
    return c.json({ skill: created }, 201);
  } catch (err) {
    return c.json({ error: `Gagal menambah skill: ${String(err)}` }, 409);
  }
});

adminRoutes.put("/skills/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID skill tidak valid" }, 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = SkillInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data skill tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }

  const d = parsed.data;
  await c.env.DB.prepare(
    `UPDATE skills SET name = ?, category = ?, level = ?, icon_slug = ?, sort_order = ?, is_visible = ?
     WHERE id = ?`,
  )
    .bind(d.name, d.category, d.level, d.icon_slug ?? null, d.sort_order, d.is_visible, id)
    .run();

  const updated = await c.env.DB.prepare("SELECT * FROM skills WHERE id = ?")
    .bind(id)
    .first<Skill>();
  if (!updated) {
    return c.json({ error: "Skill tidak ditemukan" }, 404);
  }

  return c.json({ skill: updated });
});

adminRoutes.delete("/skills/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID skill tidak valid" }, 400);
  }

  await c.env.DB.prepare("DELETE FROM skills WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});

// --- PROJECTS CRUD ---
adminRoutes.get("/projects", async (c) => {
  const res = await c.env.DB.prepare(
    "SELECT * FROM projects ORDER BY is_featured DESC, featured_order ASC, updated_at DESC",
  ).all<RawProjectRow>();

  const projects = await attachSkillsToProjects(c.env.DB, res.results);
  return c.json({ projects });
});

adminRoutes.post("/projects", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ProjectInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data proyek tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }

  const d = parsed.data;
  const [title, summary] = await Promise.all([
    resolveBilingualText(c.env, d.title_id, d.title_en),
    resolveBilingualText(c.env, d.summary_id, d.summary_en),
  ]);
  try {
    const res = await c.env.DB.prepare(
      `INSERT INTO projects (
        slug, title_id, title_en, role_label, category, summary_id, summary_en,
        content_md_id, content_md_en, thumbnail_key, gallery_keys_json,
        demo_url, repo_url, is_featured, featured_order, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        d.slug,
        title.id ?? d.title_id,
        title.en,
        d.role_label ?? null,
        d.category ?? null,
        summary.id ?? d.summary_id,
        summary.en,
        d.content_md_id ?? null,
        d.content_md_en ?? null,
        d.thumbnail_key ?? null,
        JSON.stringify(d.gallery_keys),
        d.demo_url || null,
        d.repo_url || null,
        d.is_featured,
        d.featured_order,
        d.status,
      )
      .run();

    const projectId = Number(res.meta.last_row_id);
    if (d.skill_ids.length > 0) {
      const statements = d.skill_ids.map((skillId) =>
        c.env.DB.prepare(
          "INSERT OR IGNORE INTO project_skills (project_id, skill_id) VALUES (?, ?)",
        ).bind(projectId, skillId),
      );
      await c.env.DB.batch(statements);
    }

    const row = await c.env.DB.prepare("SELECT * FROM projects WHERE id = ?")
      .bind(projectId)
      .first<RawProjectRow>();
    const [project] = row ? await attachSkillsToProjects(c.env.DB, [row]) : [null];
    return c.json({ project }, 201);
  } catch (err) {
    return c.json({ error: `Gagal membuat proyek: ${String(err)}` }, 409);
  }
});

adminRoutes.put("/projects/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID proyek tidak valid" }, 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = ProjectInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data proyek tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }

  const d = parsed.data;
  const existing = await c.env.DB.prepare(
    "SELECT title_id, title_en, summary_id, summary_en FROM projects WHERE id = ?",
  )
    .bind(id)
    .first<{
      title_id: string | null;
      title_en: string | null;
      summary_id: string | null;
      summary_en: string | null;
    }>();

  const [title, summary] = await Promise.all([
    resolveBilingualText(
      c.env,
      d.title_id,
      d.title_en,
      existing?.title_id,
      existing?.title_en,
    ),
    resolveBilingualText(
      c.env,
      d.summary_id,
      d.summary_en,
      existing?.summary_id,
      existing?.summary_en,
    ),
  ]);

  await c.env.DB.prepare(
    `UPDATE projects SET
      slug = ?, title_id = ?, title_en = ?, role_label = ?, category = ?,
      summary_id = ?, summary_en = ?, content_md_id = ?, content_md_en = ?,
      thumbnail_key = ?, gallery_keys_json = ?, demo_url = ?, repo_url = ?,
      is_featured = ?, featured_order = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`,
  )
    .bind(
      d.slug,
      title.id ?? d.title_id,
      title.en,
      d.role_label ?? null,
      d.category ?? null,
      summary.id ?? d.summary_id,
      summary.en,
      d.content_md_id ?? null,
      d.content_md_en ?? null,
      d.thumbnail_key ?? null,
      JSON.stringify(d.gallery_keys),
      d.demo_url || null,
      d.repo_url || null,
      d.is_featured,
      d.featured_order,
      d.status,
      id,
    )
    .run();

  const syncBatch: D1PreparedStatement[] = [
    c.env.DB.prepare("DELETE FROM project_skills WHERE project_id = ?").bind(id),
    ...d.skill_ids.map((skillId) =>
      c.env.DB.prepare(
        "INSERT OR IGNORE INTO project_skills (project_id, skill_id) VALUES (?, ?)",
      ).bind(id, skillId),
    ),
  ];
  await c.env.DB.batch(syncBatch);

  const row = await c.env.DB.prepare("SELECT * FROM projects WHERE id = ?")
    .bind(id)
    .first<RawProjectRow>();
  if (!row) {
    return c.json({ error: "Proyek tidak ditemukan" }, 404);
  }

  const [project] = await attachSkillsToProjects(c.env.DB, [row]);
  return c.json({ project });
});

adminRoutes.delete("/projects/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID proyek tidak valid" }, 400);
  }

  await c.env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});

// --- CERTIFICATIONS CRUD ---
adminRoutes.get("/certifications", async (c) => {
  const res = await c.env.DB.prepare(
    "SELECT * FROM certifications ORDER BY sort_order ASC, issued_date DESC",
  ).all<Certification>();
  return c.json({ certifications: res.results });
});

adminRoutes.post("/certifications", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CertificationInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data sertifikat tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }
  const d = parsed.data;
  const res = await c.env.DB.prepare(
    `INSERT INTO certifications (title, issuer, issued_date, credential_id, credential_url, sort_order, is_visible)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      d.title,
      d.issuer,
      d.issued_date,
      d.credential_id ?? null,
      d.credential_url || null,
      d.sort_order,
      d.is_visible,
    )
    .run();
  const created = await c.env.DB.prepare("SELECT * FROM certifications WHERE id = ?")
    .bind(res.meta.last_row_id)
    .first<Certification>();
  return c.json({ certification: created }, 201);
});

adminRoutes.put("/certifications/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID sertifikat tidak valid" }, 400);
  }
  const body = await c.req.json().catch(() => null);
  const parsed = CertificationInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data sertifikat tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }
  const d = parsed.data;
  await c.env.DB.prepare(
    `UPDATE certifications
     SET title = ?, issuer = ?, issued_date = ?, credential_id = ?, credential_url = ?, sort_order = ?, is_visible = ?
     WHERE id = ?`,
  )
    .bind(
      d.title,
      d.issuer,
      d.issued_date,
      d.credential_id ?? null,
      d.credential_url || null,
      d.sort_order,
      d.is_visible,
      id,
    )
    .run();
  const updated = await c.env.DB.prepare("SELECT * FROM certifications WHERE id = ?")
    .bind(id)
    .first<Certification>();
  if (!updated) {
    return c.json({ error: "Sertifikat tidak ditemukan" }, 404);
  }
  return c.json({ certification: updated });
});

adminRoutes.delete("/certifications/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID sertifikat tidak valid" }, 400);
  }
  await c.env.DB.prepare("DELETE FROM certifications WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});

// --- SERVICES CRUD ---
adminRoutes.get("/services", async (c) => {
  const res = await c.env.DB.prepare(
    "SELECT * FROM services ORDER BY sort_order ASC, id ASC",
  ).all<RawServiceRow>();
  return c.json({ services: res.results.map(mapServiceRow) });
});

adminRoutes.post("/services", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ServiceInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data service tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }
  const d = parsed.data;
  const [title, summary] = await Promise.all([
    resolveBilingualText(c.env, d.title_id, d.title_en),
    resolveBilingualText(c.env, d.summary_id, d.summary_en),
  ]);
  const res = await c.env.DB.prepare(
    `INSERT INTO services (title_id, title_en, category, summary_id, summary_en, deliverables_json, sort_order, is_visible)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      title.id ?? d.title_id,
      title.en,
      d.category ?? null,
      summary.id ?? d.summary_id,
      summary.en,
      JSON.stringify(d.deliverables),
      d.sort_order,
      d.is_visible,
    )
    .run();
  const created = await c.env.DB.prepare("SELECT * FROM services WHERE id = ?")
    .bind(res.meta.last_row_id)
    .first<RawServiceRow>();
  return c.json({ service: created ? mapServiceRow(created) : null }, 201);
});

adminRoutes.put("/services/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID service tidak valid" }, 400);
  }
  const body = await c.req.json().catch(() => null);
  const parsed = ServiceInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Data service tidak valid", details: parsed.error.flatten().fieldErrors },
      400,
    );
  }
  const d = parsed.data;
  const existing = await c.env.DB.prepare(
    "SELECT title_id, title_en, summary_id, summary_en FROM services WHERE id = ?",
  )
    .bind(id)
    .first<{
      title_id: string | null;
      title_en: string | null;
      summary_id: string | null;
      summary_en: string | null;
    }>();

  const [title, summary] = await Promise.all([
    resolveBilingualText(
      c.env,
      d.title_id,
      d.title_en,
      existing?.title_id,
      existing?.title_en,
    ),
    resolveBilingualText(
      c.env,
      d.summary_id,
      d.summary_en,
      existing?.summary_id,
      existing?.summary_en,
    ),
  ]);

  await c.env.DB.prepare(
    `UPDATE services
     SET title_id = ?, title_en = ?, category = ?, summary_id = ?, summary_en = ?, deliverables_json = ?, sort_order = ?, is_visible = ?
     WHERE id = ?`,
  )
    .bind(
      title.id ?? d.title_id,
      title.en,
      d.category ?? null,
      summary.id ?? d.summary_id,
      summary.en,
      JSON.stringify(d.deliverables),
      d.sort_order,
      d.is_visible,
      id,
    )
    .run();
  const updated = await c.env.DB.prepare("SELECT * FROM services WHERE id = ?")
    .bind(id)
    .first<RawServiceRow>();
  if (!updated) {
    return c.json({ error: "Service tidak ditemukan" }, 404);
  }
  return c.json({ service: mapServiceRow(updated) });
});

adminRoutes.delete("/services/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID service tidak valid" }, 400);
  }
  await c.env.DB.prepare("DELETE FROM services WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});

// --- MESSAGES & RESEND ---
adminRoutes.get("/messages", async (c) => {
  const res = await c.env.DB.prepare(
    "SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200",
  ).all<ContactMessage>();
  return c.json({ messages: res.results });
});

adminRoutes.post("/messages/:id/resend", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID pesan tidak valid" }, 400);
  }

  const [msg, profile] = await Promise.all([
    c.env.DB.prepare("SELECT * FROM contact_messages WHERE id = ?")
      .bind(id)
      .first<ContactMessage>(),
    c.env.DB.prepare("SELECT contact_email FROM profile_settings WHERE id = 1")
      .first<{ contact_email: string }>(),
  ]);

  if (!msg) {
    return c.json({ error: "Pesan tidak ditemukan" }, 404);
  }
  if (!profile?.contact_email) {
    return c.json({ error: "Email tujuan belum dikonfigurasi" }, 500);
  }

  const delivery = await dispatchContactEmail({
    apiKey: c.env.RESEND_API_KEY,
    fromAddress: c.env.EMAIL_FROM,
    toEmail: profile.contact_email,
    senderName: msg.sender_name,
    senderEmail: msg.sender_email,
    topic: msg.topic || "Lainnya",
    message: msg.message,
  });

  const nextStatus = delivery.sent ? "sent" : "failed";
  await c.env.DB.prepare(
    "UPDATE contact_messages SET email_status = ?, error_note = ? WHERE id = ?",
  )
    .bind(nextStatus, delivery.errorNote, id)
    .run();

  return c.json({
    ok: delivery.sent,
    email_status: nextStatus,
    error_note: delivery.errorNote,
  });
});

adminRoutes.delete("/messages/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID pesan tidak valid" }, 400);
  }
  await c.env.DB.prepare("DELETE FROM contact_messages WHERE id = ?")
    .bind(id)
    .run();
  return c.json({ ok: true });
});

// --- 1-CLICK BACKUP EXPORT ---
adminRoutes.get("/export", async (c) => {
  const db = c.env.DB;
  const [
    profile,
    skills,
    projects,
    projectSkills,
    messages,
    careerEntries,
    researchPublications,
    certifications,
    services,
  ] = await Promise.all([
    db.prepare("SELECT * FROM profile_settings").all(),
    db.prepare("SELECT * FROM skills").all(),
    db.prepare("SELECT * FROM projects").all(),
    db.prepare("SELECT * FROM project_skills").all(),
    db.prepare("SELECT * FROM contact_messages").all(),
    db.prepare("SELECT * FROM career_entries").all(),
    db.prepare("SELECT * FROM research_publications").all(),
    db.prepare("SELECT * FROM certifications").all(),
    db.prepare("SELECT * FROM services").all(),
  ]);

  const payload = {
    exported_at: new Date().toISOString(),
    schema_version: "1.3",
    tables: {
      profile_settings: profile.results,
      skills: skills.results,
      projects: projects.results,
      project_skills: projectSkills.results,
      contact_messages: messages.results,
      career_entries: careerEntries.results,
      research_publications: researchPublications.results,
      certifications: certifications.results,
      services: services.results,
    },
  };

  const filename = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
});
