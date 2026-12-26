-- Migration 0001: Initial Schema (PRD v1.2 — Personal Portfolio & Headless CMS)
-- Target: Cloudflare D1 (SQLite)

-- 1. Ringkasan profil, konfigurasi foto transparan, CV, dan email tujuan (1 baris utama)
CREATE TABLE IF NOT EXISTS profile_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  full_name TEXT NOT NULL,
  headline_id TEXT NOT NULL,
  headline_en TEXT,
  summary_short_id TEXT NOT NULL,
  summary_short_en TEXT,
  summary_long_id TEXT,
  summary_long_en TEXT,
  availability_status TEXT NOT NULL DEFAULT 'open' CHECK (availability_status IN ('open', 'limited', 'closed')),
  location TEXT,
  avatar_key TEXT,                           -- object key di Cloudflare R2
  avatar_alt TEXT,
  avatar_scale REAL NOT NULL DEFAULT 1.0,    -- rentang zoom: 0.85 s.d. 1.30
  avatar_offset_y INTEGER NOT NULL DEFAULT 0,-- geser vertikal: -40 s.d. 40 px
  avatar_backdrop_mode TEXT NOT NULL DEFAULT 'grid' CHECK (avatar_backdrop_mode IN ('grid', 'editorial_text', 'solid_soft')),
  avatar_mask_bottom INTEGER NOT NULL DEFAULT 1 CHECK (avatar_mask_bottom IN (0, 1)),
  cv_key TEXT,                               -- object key PDF CV di R2
  contact_email TEXT NOT NULL,
  social_links_json TEXT NOT NULL DEFAULT '[]', -- JSON: [{"label":"GitHub","url":"..."}]
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Daftar skill & kategori
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,                    -- 'Web & PWA' | 'Backend & Cloud' | 'AI / Machine Learning & OCR' | 'Tools & DevOps'
  level TEXT NOT NULL DEFAULT 'working' CHECK (level IN ('core', 'working', 'exploring')),
  icon_slug TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1))
);

-- 3. Daftar proyek
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_id TEXT NOT NULL,
  title_en TEXT,
  role_label TEXT,                           -- 'Proyek Mandiri' | 'Magang' | 'Riset' | 'Open Source'
  category TEXT,                             -- 'Web App' | 'AI & ML' | 'OCR' | 'System'
  summary_id TEXT NOT NULL,
  summary_en TEXT,
  content_md_id TEXT,
  content_md_en TEXT,
  thumbnail_key TEXT,
  gallery_keys_json TEXT NOT NULL DEFAULT '[]', -- JSON array object key galeri di R2
  demo_url TEXT,
  repo_url TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  featured_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Relasi many-to-many skill <-> proyek
CREATE TABLE IF NOT EXISTS project_skills (
  project_id INTEGER NOT NULL,
  skill_id INTEGER NOT NULL,
  PRIMARY KEY (project_id, skill_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

-- 5. Log pesan contact & status pengiriman email
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  topic TEXT,                                -- 'Rekrutmen' | 'Riset' | 'Proyek' | 'Lainnya'
  message TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'failed')),
  error_note TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Jejak Karier & Pendidikan (PRD Bagian 3.1 #4)
CREATE TABLE IF NOT EXISTS career_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('work', 'internship', 'education')),
  organization TEXT NOT NULL,
  role_id TEXT NOT NULL,
  role_en TEXT,
  period_label TEXT NOT NULL,                -- contoh: '2024 – Sekarang'
  location TEXT,
  description_id TEXT,
  description_en TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1))
);

-- 7. Riset & Publikasi (PRD Bagian 3.1 #4)
CREATE TABLE IF NOT EXISTS research_publications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_id TEXT NOT NULL,
  title_en TEXT,
  venue TEXT,                                -- Jurnal / Konferensi / Preprint
  publication_status TEXT NOT NULL DEFAULT 'published' CHECK (publication_status IN ('published', 'in_review', 'preprint', 'ongoing')),
  year INTEGER,
  abstract_id TEXT,
  abstract_en TEXT,
  methodology_id TEXT,
  methodology_en TEXT,
  paper_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1))
);

-- 8. Sertifikasi (PRD Bagian 3.1 #4)
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issued_date TEXT NOT NULL,                 -- contoh: '2025-08'
  credential_id TEXT,
  credential_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1))
);

-- Indeks untuk performa query publik & admin
CREATE INDEX IF NOT EXISTS idx_skills_visible_order ON skills (is_visible, category, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_status_featured ON projects (status, is_featured, featured_order, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects (category, status);
CREATE INDEX IF NOT EXISTS idx_project_skills_skill ON project_skills (skill_id, project_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_career_visible_order ON career_entries (is_visible, sort_order);
CREATE INDEX IF NOT EXISTS idx_research_visible_order ON research_publications (is_visible, sort_order);
CREATE INDEX IF NOT EXISTS idx_certifications_visible_order ON certifications (is_visible, sort_order);
