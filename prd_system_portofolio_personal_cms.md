# Product Requirements Document (PRD)

## Sistem Website Portofolio Personal & Headless CMS (Cloudflare Stack)

| Informasi Dokumen | Keterangan | 
| ----- | ----- | 
| **Nama Produk** | Website Portofolio Personal & CMS Terpadu | 
| **Versi Dokumen** | 1.2 (Pure Personal Portfolio) | 
| **Tanggal Penyusunan** | 26 Desember 2026 | 
| **Target Pengguna** | Publik (Rekruter, Tech Lead, Kolaborator Riset, Calon Klien) & Pemilik Portofolio (Admin) | 
| **Infrastruktur Utama** | Cloudflare Workers, D1 (SQLite), R2 (Object Storage), Access (Zero Trust), Turnstile | 

## 1. Latar Belakang & Tujuan

### 1.1 Tujuan Produk

Membangun website portofolio personal yang cepat, profesional, unik, dan mudah dikelola secara mandiri melalui CMS internal tanpa perlu mengubah kode maupun melakukan *deploy* ulang untuk pembaruan konten rutin.

### 1.2 Fokus & Arah Konten

Website ini didedikasikan sepenuhnya untuk menampilkan identitas profesional individu (sudut pandang *"saya"*), menonjolkan rekam jejak teknis, arsitektur sistem, riset, dan kapabilitas pribadi untuk kebutuhan rekrutmen, kolaborasi riset, serta jejaring profesional.

## 2. Arsitektur Sistem & Tech Stack

Menggunakan infrastruktur *edge* serverless dari Cloudflare agar ringan, hemat biaya operasional, dan tanpa server VPS terpisah:

| Lapisan | Teknologi | Peran & Tanggung Jawab | 
| ----- | ----- | ----- | 
| **Edge Compute & API** | Cloudflare Workers | Routing halaman publik, API RESTful CMS (`/api/*`), injeksi meta tag Open Graph & JSON-LD dinamis, pembuatan `sitemap.xml`, dan validasi JWT Cloudflare Access. | 
| **Database Relasional** | Cloudflare D1 (SQLite) | Menyimpan profil tunggal, pengaturan framing avatar, daftar skill, proyek, relasi `project_skills`, dan log pesan kontak (`contact_messages`). | 
| **Media & Asset Storage** | Cloudflare R2 | Menyimpan foto profil transparan (`.webp`/`.png`), thumbnail & galeri proyek (`.webp`), file PDF CV terbaru, sertifikat, dan `og:image`. | 
| **Autentikasi Admin** | Cloudflare Access | Mengamankan rute `/admin/*` dan endpoint mutasi `/api/admin/*` menggunakan autentikasi Zero Trust (OTP Email / SSO). | 
| **Keamanan Form Publik** | Cloudflare Turnstile + Rate Limit | Melindungi endpoint `/api/contact` dari bot/spam tanpa mengganggu kenyamanan pengguna. | 
| **Pengiriman Email** | API Email Transaksional *(mis. Resend / Brevo)* atau *Cloudflare Email Routing* | Meneruskan pesan dari formulir kontak langsung ke `contact_email` dengan `reply_to` diarahkan ke email pengirim. | 

## 3. Perencanaan Fitur

### 3.1 Sisi Publik (Pengunjung)

1. **Hero Personal & Pop-Out Cutout Avatar:**

   * Menampilkan nama, *headline*, ringkasan singkat, status ketersediaan (`Open to Work` / `Limited` / `Closed`), tautan sosial, dan tombol **Unduh CV** (mengarah ke rute tetap `/cv` -> PDF terbaru di R2).

   * Menggunakan foto profil berlatar belakang transparan (*cutout*) dengan teknik 3 lapisan 2.5D (*pop-out*), `drop-shadow` mengikuti kontur tubuh, gradasi pudar bawah (*bottom fade*), serta *subtle parallax* dan *breathing motion*.

2. **Manajemen & Tampilan Skill:**

   * Dikelompokkan berdasarkan kategori (*Web & PWA*, *Backend & Cloud*, *AI / Machine Learning & OCR*, *Tools & DevOps*).

   * Menggunakan label tingkat pengalaman objektif (`Core` / `Working` / `Exploring`), bukan *progress bar* persentase.

   * Terhubung langsung ke proyek terkait melalui relasi *many-to-many*.

3. **Katalog Proyek & Halaman Studi Kasus (*Case Study*):**

   * *Bento Grid* responsif dengan proyek unggulan (*featured*) lebih menonjol.

   * Filter berdasarkan kategori dan *tech stack*/skill.

   * Badge peran & konteks (*Proyek Mandiri*, *Magang*, *Riset*, *Open Source*).

   * Halaman detail studi kasus berformat Markdown: **Masalah -> Arsitektur & Stack -> Tantangan Teknis -> Hasil/Metrik -> Tautan Demo & Repo GitHub**.

4. **Jejak Karier, Riset & Sertifikasi:**

   * *Timeline* pendidikan dan pengalaman kerja/magang.

   * Bagian khusus riset/publikasi (ringkasan abstrak, metodologi, dan status publikasi).

   * Kartu sertifikasi dengan penerbit, tanggal, dan tautan/bukti kredensial.

5. **Catatan Teknis (*Engineering Notes* / Blog Ringkas - Opsional Tahap 2):**

   * Artikel pendek seputar arsitektur sistem dan eksperimen teknis.

6. **Dwibahasa (`ID | EN`) & SEO Profil `Person`:**

   * *Toggle* bahasa `ID | EN` yang persisten.

   * Schema JSON-LD bertipe `Person`, canonical URL unik, dan `og:image` dinamis.

7. **Formulir Kontak ke Email:**

   * Input ringkas: Nama, Email, Topik (`Rekrutmen`, `Riset`, `Proyek`, `Lainnya`), dan Pesan.

   * Dilindungi Turnstile, kolom *honeypot*, dan pembatasan laju (*rate limit*).

   * Pesan disimpan ke D1 terlebih dahulu (`email_status = 'pending'`) sebelum dikirim langsung ke email tujuan (`contact_email`) agar tidak ada pesan yang hilang saat gangguan layanan email.

### 3.2 Sisi Admin / CMS (`/admin`)

1. **Kelola Profil Terpadu (`/admin/profile`):**

   * **Tab Ringkasan Profil:** Edit nama, *headline*, bio singkat/panjang (`ID | EN`), lokasi, status ketersediaan, tautan sosial, `contact_email`, dan unggah/ganti PDF CV ke R2.

   * **Tab Foto Profil Transparan (R2):**

     * Unggah dengan mempertahankan kanal transparansi (*alpha channel*) -> kompresi browser ke WebP (`quality: 0.9`) dengan *fallback* PNG.

     * Pratinjau wajib di atas **3 latar belakang**: papan catur (*checkerboard*), terang, dan gelap.

     * Kontrol *slider* presisi: **Zoom/Scale** (`0.85`–`1.30`), **Offset Vertikal** (`-40px` s.d. `40px`), **Mode Latar Belakang** (`grid`, `editorial_text`, `solid_soft`), dan *toggle* **Soft Bottom Fade**.

     * Penghapusan otomatis file avatar lama di R2 setelah URL baru tersimpan di D1.

   * **Tab Manajemen Skill:** CRUD skill, pengelompokan kategori, label level (`core`/`working`/`exploring`), *toggle* visibilitas (`is_visible`), dan pengaturan urutan tampil (`sort_order`).

   * **Tab Kurasi Proyek Unggulan:** Memilih proyek `featured`, mengatur urutan tampil di beranda, serta pintasan tambah/edit proyek.

2. **Manajemen Proyek (`/admin/projects`):**

   * CRUD proyek dengan status `draft`, `published`, dan `archived`.

   * Editor Markdown *split-view* (*live preview*) dengan dukungan tab `ID | EN`.

   * Pemilihan relasi skill/teknologi berbentuk *tags/chips*.

   * Pengaturan *thumbnail* & galeri di R2 serta pratinjau SEO.

3. **Media Manager Mini (R2):**

   * Unggah gambar *drag-and-drop*, kompresi WebP sisi klien, input *alt text*, dan salin URL aset.

4. **Kotak Masuk Pesan (`/admin/messages`):**

   * Melihat daftar pesan kontak dari D1 beserta status pengiriman email (`pending`, `sent`, `failed`).

   * Tombol **Kirim Ulang Email** (`Resend`) untuk pesan berstatus `failed`.

5. **Backup Data 1 Klik:**

   * Ekspor seluruh tabel database D1 ke file `.json` ke perangkat lokal.

## 4. Arah Desain UI/UX

### 4.1 Gaya Visual: Editorial Teknis / *Surface Elevation*

* **Palet Warna:**

  * *Light Mode:* Latar netral hangat (`#F8F8F6`), permukaan kartu (`#FFFFFF`), teks utama (`#0F172A`), garis batas tipis `1px` (`rgba(15, 23, 42, 0.12)`).

  * *Dark Mode:* Latar *graphite* gelap (`#0F1115`), permukaan kartu (`#161920`), teks utama (`#F8FAFC`), garis batas tipis `1px` (`rgba(255, 255, 255, 0.12)`).

  * *Aksen Terkendali:* Satu warna aksen utama (mis. *cobalt blue* `#2563EB` atau *signal emerald* `#10B981`). Hindari gradien neon berlebihan.

* **Tipografi 3 Peran:**

  * **Display / Judul:** `Space Grotesk` atau `Instrument Sans` (*tracking* `-0.02em`).

  * **Body:** `Inter` atau `Geist`.

  * **Data / Indeks / Badge:** `JetBrains Mono`.

* **Prinsip Animasi:**

  * Hanya menganimasikan properti GPU-friendly (`transform`, `opacity`).

  * Wajib menghormati preferensi aksesibilitas `@media (prefers-reduced-motion: reduce)`.

### 4.2 Spesifikasi Komponen *Pop-Out Cutout Avatar*

* **Lapisan `z-0` (Backdrop):** Bingkai geometris bersudut `24px` mulai dari `top: 14%` agar puncak kepala foto keluar dari batas atas bingkai. Mendukung pola titik (*dot matrix*), tipografi besar transparan (*stroke*), atau gradasi lembut.

* **Lapisan `z-10` (Cutout Image):** `object-fit: contain; object-position: bottom center;`, menggunakan `filter: drop-shadow(...)` (bukan `box-shadow`), serta `-webkit-mask-image` / `mask-image` untuk gradasi pudar bawah (`76%` -> `100%` transparan).

* **Lapisan `z-20` (Status Pill):** Satu lencana status minimal (`Available for Work`) dengan titik indikator berdenyut lembut.

* **Interaksi:** *Breathing float* halus (`translateY: -6px`, siklus `6s`) dan *parallax* kursor ringan (rentang maksimal `±10px` pada desktop).

## 5. Skema Database Cloudflare D1 (SQLite)

```sql
-- 1. Ringkasan profil, konfigurasi foto transparan, CV, dan email tujuan (1 baris utama)
CREATE TABLE profile_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  full_name TEXT NOT NULL,
  headline_id TEXT NOT NULL,
  headline_en TEXT,
  summary_short_id TEXT NOT NULL,
  summary_short_en TEXT,
  summary_long_id TEXT,
  summary_long_en TEXT,
  availability_status TEXT DEFAULT 'open', -- 'open' | 'limited' | 'closed'
  location TEXT,
  avatar_key TEXT,                         -- object key di Cloudflare R2
  avatar_alt TEXT,
  avatar_scale REAL DEFAULT 1.0,           -- rentang zoom: 0.85 s.d. 1.30
  avatar_offset_y INTEGER DEFAULT 0,       -- geser vertikal: -40 s.d. 40 px
  avatar_backdrop_mode TEXT DEFAULT 'grid',-- 'grid' | 'editorial_text' | 'solid_soft'
  avatar_mask_bottom INTEGER DEFAULT 1,    -- 1 = aktif, 0 = nonaktif
  cv_key TEXT,                             -- object key PDF CV di R2
  contact_email TEXT NOT NULL,
  social_links_json TEXT,                  -- JSON: [{"label":"GitHub","url":"..."}]
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 2. Daftar skill & kategori
CREATE TABLE skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  level TEXT DEFAULT 'working',            -- 'core' | 'working' | 'exploring'
  icon_slug TEXT,
  sort_order INTEGER DEFAULT 0,
  is_visible INTEGER DEFAULT 1
);

-- 3. Daftar proyek
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_id TEXT NOT NULL,
  title_en TEXT,
  role_label TEXT,                         -- 'Proyek Mandiri' | 'Magang' | 'Riset' | 'Open Source'
  category TEXT,                           -- 'Web App' | 'AI & ML' | 'OCR' | 'System'
  summary_id TEXT NOT NULL,
  summary_en TEXT,
  content_md_id TEXT,
  content_md_en TEXT,
  thumbnail_key TEXT,
  demo_url TEXT,
  repo_url TEXT,
  is_featured INTEGER DEFAULT 0,
  featured_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'draft',             -- 'draft' | 'published' | 'archived'
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 4. Relasi many-to-many skill <-> proyek
CREATE TABLE project_skills (
  project_id INTEGER NOT NULL,
  skill_id INTEGER NOT NULL,
  PRIMARY KEY (project_id, skill_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

-- 5. Log pesan contact & status pengiriman email
CREATE TABLE contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  topic TEXT,                              -- 'Rekrutmen' | 'Riset' | 'Proyek' | 'Lainnya'
  message TEXT NOT NULL,
  email_status TEXT DEFAULT 'pending',     -- 'pending' | 'sent' | 'failed'
  error_note TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

## 6. Spesifikasi API Endpoints (Cloudflare Workers)

### 6.1 Endpoint Publik

| Metode & Rute | Deskripsi | 
| ----- | ----- | 
| `GET /api/public/profile` | Mengembalikan data `profile_settings` (tanpa membocorkan `contact_email` mentah bila tidak diperlukan), skill aktif (`is_visible = 1`), dan proyek `featured`. | 
| `GET /api/public/projects` | Mengembalikan daftar proyek berstatus `published` dengan dukungan query filter `?category=...&skill=...`. | 
| `GET /api/public/projects/:slug` | Mengembalikan detail studi kasus proyek beserta relasi skill-nya. | 
| `GET /cv` | Mengarahkan atau melakukan *stream* file PDF CV terbaru dari R2 (`cv_key`). | 
| `POST /api/contact` | Validasi Turnstile + honeypot + rate limit -> simpan ke `contact_messages` (`pending`) -> kirim email ke `contact_email` (`reply_to: sender_email`) -> perbarui status (`sent`/`failed`). | 

### 6.2 Endpoint Terproteksi (`/api/admin/*` — Cloudflare Access + Validasi JWT)

| Metode & Rute | Deskripsi | 
| ----- | ----- | 
| `GET /api/admin/profile` | Mengambil seluruh konfigurasi profil termasuk `contact_email`. | 
| `PUT /api/admin/profile` | Memperbarui teks profil `ID/EN`, status, framing avatar, tautan sosial, dan `contact_email`. | 
| `POST /api/admin/profile/avatar` | Validasi & unggah foto transparan ke R2 (`profile/avatar-<timestamp>.webp`), perbarui `avatar_key`, lalu hapus objek lama di R2. | 
| `POST /api/admin/profile/cv` | Mengunggah file PDF CV baru ke R2, perbarui `cv_key`, lalu hapus objek lama. | 
| `POST / PUT / DELETE /api/admin/skills` | CRUD skill, perubahan visibilitas, dan `sort_order`. | 
| `POST / PUT / DELETE /api/admin/projects` | CRUD proyek, perubahan status tayang, `is_featured`, dan sinkronisasi `project_skills`. | 
| `GET /api/admin/messages` | Melihat daftar pesan kontak dan status email. | 
| `POST /api/admin/messages/:id/resend` | Mengirim ulang email untuk pesan berstatus `failed`. | 
| `GET /api/admin/export` | Mengunduh cadangan seluruh data D1 dalam format `.json`. | 

## 7. Keamanan & Non-Functional Requirements

1. **Perlindungan Berlapis pada Admin API:** Selain mengunci rute `/admin/*` di dashboard Cloudflare Access, kode Worker **wajib** memverifikasi header JWT (`Cf-Access-Jwt-Assertion`) pada setiap request ke `/api/admin/*`.

2. **Manajemen Secret:** API key layanan email (`RESEND_API_KEY` / sejenisnya) dan `TURNSTILE_SECRET_KEY` disimpan menggunakan `wrangler secret put`, tidak pernah disimpan di kode frontend atau database D1.

3. **Sanitasi Input & Anti-XSS:**

   * Seluruh input form kontak di-*escape* sebelum dimasukkan ke template HTML email.

   * Output HTML dari editor Markdown wajib disanitasi sebelum dirender di halaman publik.

4. **Optimasi Performa:**

   * Format gambar WebP (dengan dukungan *alpha channel* untuk avatar transparan).

   * Cache header CDN optimal untuk aset R2 menggunakan nama file unik berbasis timestamp/UUID agar pembaruan foto profil langsung terlihat tanpa *stale cache*.

## 8. Tahapan Implementasi (Roadmap)

* **Fase 1 — Fondasi Data & Backend:** Setup repositori, konfigurasi `wrangler.toml`, inisialisasi D1 (migrasi skema tabel di Bagian 5), pembuatan bucket R2, serta konfigurasi Cloudflare Access & Secrets.

* **Fase 2 — CMS Inti (`/admin`):** Implementasi halaman `/admin/profile` (ringkasan, upload foto transparan + 3 mode pratinjau + slider framing, manajemen skill, upload CV), CRUD proyek Markdown, dan manajemen pesan kontak.

* **Fase 3 — Antarmuka Publik & Animasi:** Pembuatan layout Editorial Teknis (Light/Dark Mode), komponen *Pop-Out Cutout Avatar* dengan *parallax*, *Bento Grid* proyek, halaman studi kasus, *toggle* `ID | EN`, dan SEO JSON-LD `Person`.

* **Fase 4 — Integrasi Email & Pengujian Akhir:** Konfigurasi DNS email (`SPF`, `DKIM`, `DMARC`), pengujian alur `POST /api/contact` + Turnstile + Resend, pengujian aksesibilitas (`prefers-reduced-motion`), dan peluncuran domain utama.