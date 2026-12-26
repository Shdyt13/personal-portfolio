-- Migration 0003: Link Google Drive CV (cv_url) & Tabel Services

ALTER TABLE profile_settings ADD COLUMN cv_url TEXT;

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_id TEXT NOT NULL,
  title_en TEXT,
  category TEXT,                             -- contoh: 'Web Development' | 'Edge & Cloud' | 'AI & Automation'
  summary_id TEXT NOT NULL,
  summary_en TEXT,
  deliverables_json TEXT NOT NULL DEFAULT '[]', -- JSON array string: ["Arsitektur", "Deployment"]
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1))
);

CREATE INDEX IF NOT EXISTS idx_services_visible_order ON services (is_visible, sort_order);

-- Perbarui seed default agar menyertakan GitHub, LinkedIn, Instagram jika masih default
UPDATE profile_settings
SET social_links_json = '[{"label":"GitHub","url":"https://github.com/username"},{"label":"LinkedIn","url":"https://linkedin.com/in/username"},{"label":"Instagram","url":"https://instagram.com/username"}]'
WHERE id = 1
  AND social_links_json = '[{"label":"GitHub","url":"https://github.com/username"},{"label":"LinkedIn","url":"https://linkedin.com/in/username"}]';

-- Seed awal layanan (Services)
INSERT OR IGNORE INTO services (id, title_id, title_en, category, summary_id, summary_en, deliverables_json, sort_order, is_visible) VALUES
  (
    1,
    'Pengembangan Web App & PWA Modern',
    'Modern Web App & PWA Development',
    'Web & PWA',
    'Membangun aplikasi web responsif, cepat, dan offline-ready menggunakan React, TypeScript, serta arsitektur komponen yang terstruktur.',
    'Building responsive, fast, and offline-ready web applications with React, TypeScript, and clean component architecture.',
    '["UI/UX Responsif","PWA Offline-Ready","Optimasi Performa & SEO"]',
    1,
    1
  ),
  (
    2,
    'Arsitektur Backend & Serverless Cloudflare',
    'Backend & Cloudflare Serverless Architecture',
    'Backend & Cloud',
    'Perancangan REST API berlatensi rendah, database relasional D1, penyimpanan media R2, dan keamanan Zero Trust di edge.',
    'Designing low-latency REST APIs, D1 relational databases, R2 object storage, and Zero Trust edge security.',
    '["Cloudflare Workers & Hono","Skema Database D1","Zero Trust & Turnstile"]',
    2,
    1
  ),
  (
    3,
    'Integrasi AI, OCR & Otomasi Dokumen',
    'AI, OCR & Document Automation Integration',
    'Applied AI',
    'Implementasi pipeline ekstraksi teks/dokumen berbasis OCR serta evaluasi integrasi model AI untuk kebutuhan bisnis dan riset.',
    'Implementing OCR document extraction pipelines and evaluated AI integrations for business and research workflows.',
    '["Pipeline OCR Terstruktur","Integrasi API AI","Benchmark Akurasi & Latensi"]',
    3,
    1
  );
