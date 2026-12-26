-- Migration 0002: Seed Data Awal untuk Pengujian Lokal & Bootstrap CMS

INSERT OR IGNORE INTO profile_settings (
  id,
  full_name,
  headline_id,
  headline_en,
  summary_short_id,
  summary_short_en,
  summary_long_id,
  summary_long_en,
  availability_status,
  location,
  avatar_alt,
  avatar_scale,
  avatar_offset_y,
  avatar_backdrop_mode,
  avatar_mask_bottom,
  contact_email,
  social_links_json
) VALUES (
  1,
  'Nama Anda',
  'Software Engineer — Sistem Edge, Full-Stack Web & Applied AI',
  'Software Engineer — Edge Systems, Full-Stack Web & Applied AI',
  'Merancang sistem web yang cepat, arsitektur serverless di edge, serta integrasi AI/OCR yang terukur dan siap produksi.',
  'Designing fast web systems, edge-native serverless architectures, and measurable production AI/OCR integrations.',
  'Saya berfokus pada pengembangan arsitektur web modern, backend terdistribusi di Cloudflare Workers, serta eksperimen rekayasa AI terapan. Setiap proyek dirancang dengan perhatian tinggi terhadap performa, kejelasan arsitektur, dan pengalaman pengguna yang tenang namun presisi.',
  'I focus on modern web architecture, distributed edge backends on Cloudflare Workers, and applied AI engineering. Every system is crafted with high attention to performance, architectural clarity, and calm, tactile user experience.',
  'open',
  'Indonesia',
  'Foto profil personal',
  1.0,
  0,
  'grid',
  1,
  'hello@example.com',
  '[{"label":"GitHub","url":"https://github.com/username"},{"label":"LinkedIn","url":"https://linkedin.com/in/username"}]'
);

INSERT OR IGNORE INTO skills (name, category, level, icon_slug, sort_order, is_visible) VALUES
  ('TypeScript', 'Web & PWA', 'core', 'typescript', 1, 1),
  ('React', 'Web & PWA', 'core', 'react', 2, 1),
  ('Tailwind CSS', 'Web & PWA', 'core', 'tailwindcss', 3, 1),
  ('Cloudflare Workers', 'Backend & Cloud', 'core', 'cloudflare', 4, 1),
  ('Cloudflare D1 & R2', 'Backend & Cloud', 'core', 'sqlite', 5, 1),
  ('Hono', 'Backend & Cloud', 'core', 'hono', 6, 1),
  ('Python & OCR Pipeline', 'AI / Machine Learning & OCR', 'working', 'python', 7, 1),
  ('Vision LLM Evaluation', 'AI / Machine Learning & OCR', 'exploring', 'sparkles', 8, 1),
  ('GitHub Actions & CI/CD', 'Tools & DevOps', 'working', 'github', 9, 1);

INSERT OR IGNORE INTO projects (
  slug,
  title_id,
  title_en,
  role_label,
  category,
  summary_id,
  summary_en,
  content_md_id,
  content_md_en,
  demo_url,
  repo_url,
  is_featured,
  featured_order,
  status
) VALUES (
  'edge-portfolio-cms',
  'Portofolio Personal & Headless CMS di Cloudflare Edge',
  'Personal Portfolio & Headless CMS on Cloudflare Edge',
  'Proyek Mandiri',
  'System',
  'Sistem portofolio dwibahasa dengan CMS terpadu di atas Cloudflare Workers, D1, R2, dan Access tanpa server VPS.',
  'Bilingual personal portfolio with an integrated headless CMS powered by Cloudflare Workers, D1, R2, and Access with zero VPS.',
  '## Masalah\nBanyak situs portofolio statis menuntut perubahan kode dan deploy ulang setiap kali memperbarui proyek, CV, atau profil.\n\n## Arsitektur & Stack\nMenggunakan **Cloudflare Workers** (Hono), **D1 (SQLite)**, **R2** untuk aset media & PDF CV, serta **Cloudflare Access** untuk proteksi rute `/admin/*`.\n\n## Tantangan Teknis\nMenjaga transparansi *alpha channel* pada foto profil WebP, penghapusan otomatis objek R2 lama, serta validasi JWT Zero Trust langsung di edge.\n\n## Hasil & Metrik\n- Latensi API < 50ms di edge\n- Biaya operasional mendekati nol (free tier friendly)\n- Pembaruan konten 100% mandiri tanpa rebuild',
  '## Problem\nStatic portfolios often require code edits and redeploys for routine updates to projects, CV files, or profile metadata.\n\n## Architecture & Stack\nBuilt on **Cloudflare Workers** (Hono), **D1 (SQLite)**, **R2** for media & CV PDFs, and **Cloudflare Access** for `/admin/*` protection.\n\n## Technical Challenges\nPreserving WebP alpha transparency for cutout avatars, automatic R2 cleanup of replaced assets, and edge JWT verification.\n\n## Outcomes\n- Sub-50ms edge API latency\n- Near-zero operational overhead\n- Fully self-managed content without redeploys',
  'https://example.com',
  'https://github.com/username/personal-portfolio-cms',
  1,
  1,
  'published'
);

INSERT OR IGNORE INTO project_skills (project_id, skill_id)
SELECT p.id, s.id
FROM projects p
JOIN skills s ON s.name IN ('TypeScript', 'React', 'Cloudflare Workers', 'Cloudflare D1 & R2', 'Hono')
WHERE p.slug = 'edge-portfolio-cms';

INSERT OR IGNORE INTO career_entries (
  entry_type, organization, role_id, role_en, period_label, location, description_id, description_en, sort_order, is_visible
) VALUES (
  'work',
  'Independent Engineering Studio',
  'Full-Stack & Edge Systems Engineer',
  'Full-Stack & Edge Systems Engineer',
  '2025 – Sekarang',
  'Indonesia (Remote)',
  'Membangun aplikasi web berlatensi rendah, pipeline dokumen OCR, serta sistem CMS serverless untuk klien dan riset mandiri.',
  'Building low-latency web applications, OCR document pipelines, and serverless CMS platforms for clients and independent research.',
  1,
  1
);

INSERT OR IGNORE INTO research_publications (
  title_id, title_en, venue, publication_status, year, abstract_id, abstract_en, methodology_id, methodology_en, sort_order, is_visible
) VALUES (
  'Evaluasi Ekstraksi Teks Dokumen Terstruktur Berbasis Pipeline OCR Hibrida',
  'Evaluating Structured Document Text Extraction via Hybrid OCR Pipelines',
  'Technical Working Paper',
  'preprint',
  2026,
  'Studi perbandingan akurasi dan latensi ekstraksi tabel/form pada dokumen hasil pindai kualitas rendah menggunakan kombinasi deteksi layout dan model OCR ringan.',
  'Comparative evaluation of accuracy and latency for table/form extraction on low-quality scans combining layout detection with lightweight OCR models.',
  'Benchmark pada 500 dokumen sintetis & nyata dengan metrik CER, WER, dan biaya inferensi per halaman.',
  'Benchmarked across 500 synthetic and real documents measuring CER, WER, and inference cost per page.',
  1,
  1
);

INSERT OR IGNORE INTO certifications (
  title, issuer, issued_date, credential_id, credential_url, sort_order, is_visible
) VALUES (
  'Cloudflare Developer Platform Fundamentals',
  'Cloudflare',
  '2025-11',
  'CF-DEV-2025',
  'https://developers.cloudflare.com/',
  1,
  1
);
