# Panduan Deployment Produksi & Konfigurasi DNS Email (Cloudflare Stack)

Dokumen ini merangkum langkah rilis produksi untuk **Website Portofolio Personal & Headless CMS** di atas Cloudflare Workers, D1, R2, Access, Turnstile, dan Resend.

---

## 1. Provisioning Resource Cloudflare (D1 & R2)

```powershell
# Login Wrangler (sekali saja)
npx wrangler login

# 1. Buat database D1 produksi
npx wrangler d1 create portfolio-db
# -> Salin `database_id` yang muncul ke `wrangler.jsonc`

# 2. Terapkan migrasi skema & seed ke D1 produksi
npm run db:migrate:remote

# 3. Buat bucket R2 produksi
npx wrangler r2 bucket create portfolio-media
```

---

## 2. Konfigurasi Variabel & Secrets Produksi

Perbarui bagian `vars` di `wrangler.jsonc` sebelum deploy produksi:

```jsonc
"vars": {
  "ENVIRONMENT": "production",
  "ALLOW_DEV_ADMIN_BYPASS": "false",
  "SITE_URL": "https://domain-anda.com",
  "TURNSTILE_SITE_KEY": "0x4AAAAAAA..."
}
```

Lalu simpan seluruh secret sensitif melalui `wrangler secret put` (jangan pernah ditulis di kode atau `wrangler.jsonc`):

```powershell
npx wrangler secret put CF_ACCESS_TEAM_DOMAIN
npx wrangler secret put CF_ACCESS_AUD
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EMAIL_FROM
```

Contoh nilai:
- `CF_ACCESS_TEAM_DOMAIN`: `nama-tim-anda.cloudflareaccess.com`
- `CF_ACCESS_AUD`: Application Audience (AUD) tag dari Cloudflare Zero Trust → Access → Applications.
- `EMAIL_FROM`: `Portofolio <noreply@domain-anda.com>`

---

## 3. Konfigurasi Cloudflare Access (Zero Trust)

Di **Cloudflare Zero Trust Dashboard → Access → Applications → Add an Application (Self-hosted)**:
1. Proteksi rute `/admin*` dan `/api/admin*` pada domain Anda.
2. Buat policy **Allow** hanya untuk email pribadi Anda (metode *One-Time PIN* atau *Google/GitHub SSO*).
3. Salin nilai **Application Audience (AUD) Tag** lalu simpan ke `CF_ACCESS_AUD` via `wrangler secret put`.
4. Worker secara otomatis memverifikasi signature JWT `Cf-Access-Jwt-Assertion` (RS256 JWKS) pada setiap request `/api/admin/*`.

---

## 4. Konfigurasi DNS Email (`SPF`, `DKIM`, `DMARC`)

Agar email dari formulir kontak (`POST /api/contact`) masuk ke Inbox (tidak masuk Spam):

1. Tambahkan domain Anda di dashboard **Resend** (atau Brevo).
2. Di **Cloudflare DNS** domain Anda, tambahkan record yang diberikan penyedia email:
   - **DKIM (`TXT` / `CNAME`):** sesuai kunci DKIM dari Resend (`resend._domainkey`).
   - **SPF (`TXT`):** mis. `v=spf1 include:_spf.resend.com ~all` (gabungkan jika sudah punya SPF lain).
   - **DMARC (`TXT` pada `_dmarc`):**
     ```text
     v=DMARC1; p=quarantine; rua=mailto:dmarc@domain-anda.com; pct=100; adkim=s; aspf=s
     ```
3. Verifikasi status domain hingga **Verified**, lalu uji pengiriman pesan melalui formulir kontak di situs dan pantau status `SENT` di `/admin/messages`.

---

## 5. Build, Typecheck & Deploy

```powershell
npm run cf-typegen
npm run typecheck
npm run deploy
```

---

## 6. Checklist Pengujian Akhir Pasca-Deploy

- [ ] **Aksesibilitas Motion:** Aktifkan *Reduce Motion* di OS/DevTools → pastikan *breathing float*, *parallax*, dan transisi besar otomatis nonaktif.
- [ ] **Keamanan Admin:** Akses `GET /api/admin/profile` tanpa sesi Cloudflare Access → harus mengembalikan `401 Unauthorized`.
- [ ] **Keamanan Form Kontak:** Uji submit form dengan Turnstile valid → cek pesan tersimpan di D1 dan email masuk ke `contact_email` dengan `Reply-To` pengirim.
- [ ] **SEO & Social Preview:** Uji URL beranda (`/`) dan studi kasus (`/projects/:slug`) menggunakan Rich Results Test (JSON-LD `Person` & `CreativeWork`) dan Open Graph debugger.
- [ ] **Rute CV & Sitemap:** Pastikan `/cv` men-stream PDF terbaru dari R2 dan `/sitemap.xml` menampilkan seluruh proyek berstatus `published`.
