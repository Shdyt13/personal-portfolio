# Sapar Hidayat. S — Personal Portfolio & Headless CMS

Website portofolio resmi **Sapar Hidayat. S** sekaligus **Headless CMS** penuh yang dibangun di atas ekosistem **Cloudflare Workers**, **Cloudflare D1**, dan **Cloudflare Workers AI**. Dirancang dengan gaya visual **Editorial Teknis + Neumorphism**, animasi terkurasi berbasis `motion/react`, dukungan **PWA Install Shortcut**, SEO Edge lengkap, serta **Auto-Translate ID ↔ EN** otomatis di sisi server.

- **Live Website:** [https://saparhidayat.my.id](https://saparhidayat.my.id)
- **Studio Admin CMS:** [https://saparhidayat.my.id/admin](https://saparhidayat.my.id/admin)
- **Sitemap XML:** [https://saparhidayat.my.id/sitemap.xml](https://saparhidayat.my.id/sitemap.xml)

---

## Fitur Utama

### 1. Halaman Publik (User-Facing)
- **7 Section Terstruktur:**
  - **Home (Hero):** Nama, foto profil *Pop-Out Cutout* (mendukung mode *Editorial* & bingkai penuh), ringkasan singkat, tombol aksi (`View Project` & `Contact Me`), serta 3 kartu metrik animasi (*RollingNumber*).
  - **About:** Layout 2 kolom (Bio lengkap di kiri; daftar tautan sosial media vertikal GitHub, LinkedIn, Instagram & tombol **Lihat CV** terhubung ke Google Drive via `/cv` di kanan).
  - **Skill:** 4 kategori keahlian dengan chip interaktif yang langsung memfilter proyek terkait saat diklik.
  - **Project:** Grid showcase proyek dengan filter kategori/pencarian serta halaman detail proyek ringkas (`/projects/:slug`).
  - **Sertifikat:** Daftar sertifikasi beserta penerbit, tanggal, dan tautan kredensial.
  - **Services:** Daftar layanan teknis beserta deliverables.
  - **Kontak:** Form kirim pesan dengan validasi inline, *honeypot*, *rate limiting*, dukungan Cloudflare Turnstile, penyimpanan ke D1, dan notifikasi email via Resend.
- **Dwibahasa (`ID | EN`) & Tema (`Terang | Gelap`):**
  - Mode terang (`#DFDFDA` / `#F7F7F4`) dan mode gelap (`#040914` / `#0F1E38`) dengan latar **3D Geometric Layered Background**.
  - Navigasi sticky full-width dengan *active section observer* pada Desktop/Tablet, serta **Mobile Bottom Navigation Bar** (4 menu utama + menu `··· Lainnya`).
- **SEO & Edge Rendering (`saparhidayat.my.id`):**
  - `HTMLRewriter` di Edge menyuntikkan tag **Open Graph**, **Twitter Card**, `<link rel="canonical">`, dan **JSON-LD** (`Person`, `WebSite`, & `CreativeWork`) secara dinamis.
  - Redirect `301` otomatis dari `www.saparhidayat.my.id` ke `saparhidayat.my.id`, `/robots.txt` (`noindex` untuk `/admin`), serta `/sitemap.xml` dinamis.

### 2. Studio Admin CMS (`/admin`)
- **Autentikasi Aman:** Halaman login khusus (`/admin/login`) dengan cookie sesi `HttpOnly; Secure; SameSite=Lax` bertanda tangan **HMAC-SHA256** (masa aktif 7 hari), *rate limiter* percobaan login, tombol **Logout**, serta dukungan opsional **Cloudflare Access JWT** (`RS256`).
- **Auto-Translate ID ↔ EN Otomatis:** Di halaman Admin (`Profil & About Me`, `Proyek`, `Services`), cukup ketik konten dalam **satu bahasa** (Indonesia atau Inggris) — backend otomatis mendeteksi bahasa dan menerjemahkannya ke bahasa pasangannya menggunakan **Cloudflare Workers AI** (`@cf/meta/m2m100-1.2b` dengan fallback otomatis).
- **Manajemen Konten Lengkap:**
  - **Profil & About Me:** Edit identitas, narasi, link CV Google Drive, tautan sosial media, **Cutout Avatar Studio** (pratinjau 3 latar: checkerboard, terang, gelap + slider skala/posisi), CRUD Skill, dan kurasi *Featured Projects*.
  - **Proyek, Sertifikat, & Services:** Halaman Daftar, Tambah (`/new`), dan Edit (`/:id/edit`) terpisah.
  - **Media Manager:** Unggah & kelola gambar WebP/PNG/JPEG (tersimpan otomatis di tabel D1 `media_assets` tanpa wajib mengaktifkan R2, dan tetap kompatibel penuh jika binding R2 `MEDIA` ditambahkan).
  - **Kotak Masuk:** Pantau pesan pengunjung dan kirim ulang notifikasi email.
  - **Backup JSON 1 Klik:** Ekspor seluruh database CMS ke file JSON (`/api/admin/export`).
- **PWA Install Shortcut:** Mendukung instalasi langsung sebagai aplikasi shortcut di Desktop (Chrome/Edge), Android, dan iOS Safari melalui tombol **Install Shortcut** beserta manifest & Service Worker.

---

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, `motion/react`, Lucide Icons |
| **Backend / Edge** | Cloudflare Workers, Hono, Zod |
| **Database & Storage** | Cloudflare D1 (SQLite Edge + `media_assets` BLOB fallback), opsional Cloudflare R2 |
| **AI Translation** | Cloudflare Workers AI (`@cf/meta/m2m100-1.2b`) |
| **Keamanan & Email** | HMAC-SHA256 Session Cookie, Cloudflare Access (opsional), Cloudflare Turnstile, Resend |

---

## Struktur Direktori

```text
Personal-Portofolio/
├── migrations/                  # Migrasi skema & seed D1 (0001 s.d. 0007)
├── public/                      # Favicon, PWA manifest, Service Worker, ikon shortcut
├── scripts/
│   └── verify-e2e.mjs           # Skrip pengujian E2E otomatis
├── src/
│   ├── shared/
│   │   └── types.ts             # Skema Zod & tipe data bersama (client + worker)
│   ├── worker/
│   │   ├── index.ts             # Entrypoint Hono, /cv, /media/*, /sitemap.xml, Edge SEO
│   │   ├── routes/              # public.ts, admin.ts, auth.ts
│   │   └── lib/                 # auth.ts, db.ts, email.ts, security.ts, storage.ts, translate.ts
│   └── client/
│       ├── styles/tokens.css    # Token warna Light/Dark & utilitas Neumorphism
│       ├── components/          # NeumorphicCard, MorphButton, ToastProvider, InstallShortcutModal, dll.
│       ├── lib/                 # api.ts, publicApi.ts, i18n.ts, motion.ts, router.ts, usePwaInstall.ts
│       ├── public/              # PublicNavbar, PublicPortfolioPage, PopOutAvatar, Sections, PublicFooter
│       └── admin/               # AdminLoginPage, AdminLayout, profile/, projects/, certificates/, services/, media/, messages/
├── wrangler.jsonc               # Konfigurasi Cloudflare Workers, D1, AI, & Static Assets
├── DEPLOYMENT.md                # Panduan deploy produksi detail
└── package.json
```

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js** 20+ dan **npm**
- Akun Cloudflare (untuk deploy)

### Langkah Setup
1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Siapkan variabel lokal (`.dev.vars`):**
   Salin `.dev.vars.example` menjadi `.dev.vars`, lalu sesuaikan:
   ```env
   ENVIRONMENT=development
   ALLOW_DEV_ADMIN_BYPASS=false
   ADMIN_EMAIL=your_email@example.com
   ADMIN_PASSWORD=your_secure_password
   TURNSTILE_SECRET_KEY=
   RESEND_API_KEY=
   EMAIL_FROM=Portfolio Contact <onboarding@resend.dev>
   ```
3. **Terapkan migrasi database D1 lokal:**
   ```bash
   npm run db:migrate:local
   ```
4. **Build frontend & jalankan Worker lokal:**
   ```bash
   npm run build
   npm run dev:worker
   ```
   Akses aplikasi di `http://localhost:8787` dan panel admin di `http://localhost:8787/admin`.

---

## Perintah NPM

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan dev server Vite (frontend) |
| `npm run dev:worker` | Menjalankan Cloudflare Worker & D1 lokal via Wrangler |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run cf-typegen` | Generate ulang `worker-configuration.d.ts` dari `wrangler.jsonc` |
| `npm run build` | Build produksi frontend ke `dist/client` |
| `npm run db:migrate:local` | Terapkan migrasi D1 ke database lokal |
| `npm run db:migrate:remote` | Terapkan migrasi D1 ke database Cloudflare produksi |
| `npm run deploy` | Build frontend dan deploy ke Cloudflare Workers |

---

## Deploy ke Cloudflare

1. **Login Wrangler:**
   ```bash
   npx wrangler login
   ```
2. **Buat database D1 & perbarui `database_id` di `wrangler.jsonc`:**
   ```bash
   npx wrangler d1 create portfolio-db
   ```
3. **Terapkan seluruh migrasi D1 ke remote:**
   ```bash
   npm run db:migrate:remote
   ```
4. **Pasang Secrets produksi:**
   ```bash
   npx wrangler secret put ADMIN_PASSWORD
   # Opsional untuk email, proteksi bot, dan Cloudflare Access:
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put EMAIL_FROM
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put CF_ACCESS_TEAM_DOMAIN
   npx wrangler secret put CF_ACCESS_AUD
   ```
5. **Deploy:**
   ```bash
   npm run deploy
   ```

Panduan produksi yang lebih lengkap tersedia di [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Ringkasan Endpoint API

- **Publik:**
  - `GET /api/health` — Cek status Worker & koneksi D1
  - `GET /api/public/profile` — Bundle profil, skill, layanan, dan sertifikat
  - `GET /api/public/projects` & `GET /api/public/projects/:slug` — Daftar & detail proyek
  - `POST /api/contact` — Kirim pesan kontak
  - `GET /cv` — Redirect ke link Google Drive CV
  - `GET /media/*` — Streaming aset gambar dari D1/R2
  - `GET /sitemap.xml` — Sitemap XML dinamis
- **Autentikasi:**
  - `GET /api/auth/me`, `POST /api/auth/login`, `POST /api/auth/logout`
- **Admin (Terproteksi Sesi / Cloudflare Access):**
  - `GET/PUT /api/admin/profile`, `POST /api/admin/profile/avatar`
  - `CRUD /api/admin/skills`, `/api/admin/projects`, `/api/admin/certifications`, `/api/admin/services`
  - `GET/POST/DELETE /api/admin/media`
  - `GET /api/admin/messages`, `POST /api/admin/messages/:id/resend`
  - `GET /api/admin/export` — Unduh backup JSON penuh

---

## Penulis

**Sapar Hidayat. S**
- Website: [https://saparhidayat.my.id](https://saparhidayat.my.id)
- GitHub: [https://github.com/Shdyt13](https://github.com/Shdyt13)
- LinkedIn: [https://www.linkedin.com/in/sapar-hidayat-s-200684301/](https://www.linkedin.com/in/sapar-hidayat-s-200684301/)
