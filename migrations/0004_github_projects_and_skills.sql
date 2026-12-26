-- Migration 0004: Sinkronisasi Skill & Proyek Nyata dari Repository GitHub (Shdyt13)

-- Hapus data contoh lama agar diganti data nyata dari GitHub
DELETE FROM project_skills;
DELETE FROM projects;
DELETE FROM skills;

-- 1. Daftar Skill Nyata (terhubung langsung ke proyek di bawah)
INSERT INTO skills (name, category, level, icon_slug, sort_order, is_visible) VALUES
  -- Web & PWA
  ('React', 'Web & PWA', 'core', 'react', 1, 1),
  ('TypeScript', 'Web & PWA', 'core', 'typescript', 2, 1),
  ('JavaScript', 'Web & PWA', 'core', 'javascript', 3, 1),
  ('Tailwind CSS', 'Web & PWA', 'core', 'tailwindcss', 4, 1),
  ('PWA', 'Web & PWA', 'core', 'pwa', 5, 1),
  ('IndexedDB', 'Web & PWA', 'working', 'database', 6, 1),
  ('HTML5 & CSS3', 'Web & PWA', 'core', 'html5', 7, 1),
  ('Bootstrap 5', 'Web & PWA', 'working', 'bootstrap', 8, 1),
  ('Three.js', 'Web & PWA', 'exploring', 'threejs', 9, 1),

  -- Backend & Cloud
  ('Cloudflare Workers', 'Backend & Cloud', 'core', 'cloudflare', 10, 1),
  ('Cloudflare D1', 'Backend & Cloud', 'core', 'sqlite', 11, 1),
  ('PHP', 'Backend & Cloud', 'core', 'php', 12, 1),
  ('Laravel', 'Backend & Cloud', 'working', 'laravel', 13, 1),
  ('Filament', 'Backend & Cloud', 'working', 'filament', 14, 1),
  ('CodeIgniter 3', 'Backend & Cloud', 'working', 'codeigniter', 15, 1),
  ('FastAPI', 'Backend & Cloud', 'working', 'fastapi', 16, 1),
  ('Flask', 'Backend & Cloud', 'working', 'flask', 17, 1),
  ('SQLite', 'Backend & Cloud', 'core', 'sqlite', 18, 1),

  -- AI / Machine Learning & OCR
  ('Python', 'AI / Machine Learning & OCR', 'core', 'python', 19, 1),
  ('TensorFlow', 'AI / Machine Learning & OCR', 'working', 'tensorflow', 20, 1),
  ('XGBoost', 'AI / Machine Learning & OCR', 'working', 'xgboost', 21, 1),
  ('OCR (Tesseract/EasyOCR/PaddleOCR)', 'AI / Machine Learning & OCR', 'working', 'scan', 22, 1),

  -- Tools & Security
  ('Docker', 'Tools & DevOps', 'working', 'docker', 23, 1),
  ('AES-256-GCM', 'Tools & DevOps', 'working', 'shield', 24, 1);

-- 2. Daftar 12 Proyek Pilihan dari GitHub Shdyt13
INSERT INTO projects (
  slug, title_id, title_en, role_label, category,
  summary_id, summary_en, content_md_id, content_md_en,
  demo_url, repo_url, is_featured, featured_order, status
) VALUES
  (
    'gendigital-web',
    'Gendigital.id — Web Portofolio & CMS Internal',
    'Gendigital.id — Official Web Portfolio & Internal CMS',
    'Proyek Mandiri',
    'Web App',
    'Website portofolio resmi & CMS Admin internal Gendigital.id dengan React 19, TypeScript, Tailwind CSS v4, logo 3D Three.js, Cloudflare Workers & D1, dukungan dwi-bahasa ID/EN, dan PWA.',
    'Official portfolio & internal admin CMS for Gendigital.id built with React 19, TypeScript, Tailwind CSS v4, Three.js 3D logo, Cloudflare Workers & D1, bilingual ID/EN support, and PWA.',
    '## Masalah\nKebutuhan platform web resmi yang cepat, mudah dikelola mandiri melalui CMS internal, dan tetap ringan tanpa biaya VPS bulanan.\n\n## Arsitektur & Stack\nDibangun dengan **React 19**, **TypeScript**, **Tailwind CSS v4**, logo 3D interaktif berbasis **Three.js**, serta backend **Cloudflare Workers** dan database **D1**.\n\n## Fitur Utama\n- Mode terang/gelap & dwi-bahasa ID/EN\n- Layout responsif dengan mobile bottom bar & install shortcut PWA\n- Panel login admin untuk pengelolaan konten dinamis',
    '## Problem\nNeeded a fast official web platform with an internal self-managed CMS and zero VPS overhead.\n\n## Architecture & Stack\nBuilt with **React 19**, **TypeScript**, **Tailwind CSS v4**, interactive **Three.js** 3D logo, and **Cloudflare Workers** + **D1**.\n\n## Key Features\n- Light/dark theme & bilingual ID/EN\n- Responsive layout with mobile bottom bar & PWA install shortcut\n- Admin login for dynamic content management',
    NULL,
    'https://github.com/Shdyt13/gendigital-web',
    1,
    1,
    'published'
  ),
  (
    'smart-inventory-management',
    'Smart Inventory Management (Local-First PWA)',
    'Smart Inventory Management (Local-First PWA)',
    'Proyek Mandiri',
    'Web App',
    'Aplikasi PWA local-first untuk kontrol inventaris dan stok UMKM yang bekerja offline melalui IndexedDB, dilengkapi stock opname, label barcode/QR, laporan CSV/PDF, backup ZIP terenkripsi AES-256-GCM, serta lisensi perangkat Cloudflare Workers/D1.',
    'Local-first PWA for SME inventory control working offline via IndexedDB with stock opname, barcode/QR labels, CSV/PDF reports, AES-256-GCM encrypted ZIP backups, and Cloudflare Workers/D1 device licensing.',
    '## Masalah\nBanyak UMKM mengalami kendala pencatatan stok ketika koneksi internet tidak stabil serta membutuhkan keamanan data cadangan yang kuat.\n\n## Arsitektur & Stack\nArsitektur **Local-First PWA** menggunakan **JavaScript**, **IndexedDB**, enkripsi **AES-256-GCM** untuk backup ZIP, serta **Cloudflare Workers & D1** untuk manajemen lisensi perangkat.\n\n## Fitur Utama\n- Pencatatan produk, pergerakan stok, dan stock opname offline\n- Pembuatan label barcode/QR dan ekspor laporan CSV/PDF\n- Backup terenkripsi AES-256-GCM',
    '## Problem\nSMEs often struggle with stock tracking under unreliable internet and require secure encrypted backups.\n\n## Architecture & Stack\n**Local-First PWA** powered by **JavaScript**, **IndexedDB**, **AES-256-GCM** encrypted ZIP backups, and **Cloudflare Workers & D1** device licensing.\n\n## Key Features\n- Offline product tracking and stock opname\n- Barcode/QR label printing and CSV/PDF reporting\n- Encrypted AES-256-GCM backups',
    NULL,
    'https://github.com/Shdyt13/smart-inventory-manajement',
    1,
    2,
    'published'
  ),
  (
    'aplikasi-cek-hpp',
    'HPP & Pricing Smart (Aplikasi Cek HPP)',
    'HPP & Pricing Smart (COGS Calculator PWA)',
    'Proyek Mandiri',
    'Web App',
    'Aplikasi PWA berbasis web untuk membantu UMKM mengelola data barang, menghitung Harga Pokok Produksi (HPP), dan menentukan estimasi harga jual serta margin keuntungan dengan enkripsi AES-256 dan IndexedDB offline.',
    'Web-based PWA helping SMEs manage products, calculate Cost of Goods Sold (COGS), and estimate selling prices & profit margins with AES-256 encryption and offline IndexedDB storage.',
    '## Masalah\nPelaku UMKM kerap kesulitan menghitung HPP secara presisi dan menentukan margin keuntungan yang sehat.\n\n## Arsitektur & Stack\nDibangun sebagai **PWA** dengan **JavaScript**, penyimpanan lokal **IndexedDB**, dan enkripsi **AES-256-GCM** untuk backup data terenkripsi.\n\n## Hasil & Manfaat\n- Bekerja penuh secara offline di perangkat pengguna\n- Kalkulasi HPP, harga jual, dan margin otomatis\n- Ekspor laporan CSV dan backup terenkripsi',
    '## Problem\nSmall businesses often struggle to calculate COGS accurately and set sustainable profit margins.\n\n## Architecture & Stack\nBuilt as an offline-first **PWA** with **JavaScript**, **IndexedDB**, and **AES-256-GCM** encrypted backups.\n\n## Outcomes\n- Full offline operation\n- Automated COGS, pricing, and margin calculation\n- CSV report export and encrypted backups',
    NULL,
    'https://github.com/Shdyt13/Aplikasi-Cek-HPP',
    1,
    3,
    'published'
  ),
  (
    'optimizing-bitcoin-predictions',
    'Optimizing Bitcoin Predictions — Hybrid LSTM-XGBoost DSS',
    'Optimizing Bitcoin Predictions — Hybrid LSTM-XGBoost DSS',
    'Riset',
    'AI & ML',
    'Sistem Pendukung Keputusan (DSS) peramalan BTC/IDR menggunakan LSTM, XGBoost, dan 3-Fold OOF Hybrid Stacking dengan peramalan multi-step (H+1, H+3, H+7) serta 945-grid hyperparameter tuning.',
    'BTC/IDR forecasting DSS using LSTM, XGBoost & 3-Fold OOF Hybrid Stacking with direct multi-step forecasting (H+1, H+3, H+7), 945-grid hyperparameter tuning, and 90:10 chronological split.',
    '## Masalah\nVolatilitas harga BTC/IDR membuat model peramalan tunggal rentan terhadap bias jangka pendek maupun jangka menengah.\n\n## Arsitektur & Stack\nMenggabungkan **TensorFlow (LSTM)** dan **XGBoost** dalam skema *3-Fold Out-of-Fold Hybrid Stacking* dengan **Flask**, **React**, dan **Docker**.\n\n## Metodologi & Eksperimen\n- Direct multi-step forecasting untuk horizon H+1, H+3, dan H+7\n- 945-grid hyperparameter tuning dengan pembagian kronologis 90:10',
    '## Problem\nHigh BTC/IDR volatility makes single forecasting models prone to horizon-specific bias.\n\n## Architecture & Stack\nCombines **TensorFlow (LSTM)** and **XGBoost** via 3-Fold OOF Hybrid Stacking, served with **Flask**, **React**, and **Docker**.\n\n## Methodology\n- Direct multi-step forecasting (H+1, H+3, H+7)\n- 945-grid hyperparameter search with 90:10 chronological split',
    NULL,
    'https://github.com/Shdyt13/Optimizing-Bitcoin-Predictions',
    0,
    4,
    'published'
  ),
  (
    'comparative-ocr-analysis',
    'Comparative OCR Analysis Dashboard',
    'Comparative OCR Analysis Dashboard',
    'Riset',
    'OCR',
    'Dashboard benchmark komprehensif untuk mengevaluasi dan memvisualisasikan performa, CER, dan WER dari berbagai mesin OCR (Tesseract, EasyOCR, PaddleOCR) pada beragam kondisi gambar.',
    'Comprehensive benchmarking dashboard to evaluate and visualize performance, CER, and WER across Tesseract, EasyOCR, and PaddleOCR under varied image conditions.',
    '## Masalah\nMemilih mesin OCR yang tepat membutuhkan evaluasi objektif terhadap akurasi karakter (CER), kata (WER), dan waktu inferensi pada berbagai kualitas citra.\n\n## Arsitektur & Stack\nBackend **FastAPI (Python)** untuk eksekusi paralel **Tesseract, EasyOCR, dan PaddleOCR** dengan antarmuka visualisasi **React**.\n\n## Hasil\n- Perbandingan metrik CER, WER, dan latensi secara berdampingan\n- Pengujian di berbagai kondisi pencahayaan dan distorsi citra',
    '## Problem\nSelecting the right OCR engine requires objective evaluation of CER, WER, and latency across diverse image conditions.\n\n## Architecture & Stack\n**FastAPI (Python)** backend running **Tesseract, EasyOCR, and PaddleOCR** with a **React** visualization dashboard.\n\n## Outcomes\n- Side-by-side CER, WER, and latency benchmarking\n- Evaluation across degraded and noisy scan conditions',
    NULL,
    'https://github.com/Shdyt13/comparative-ocr-analysis',
    0,
    5,
    'published'
  ),
  (
    'ocr-bantuan-sosial-dinsos',
    'Sistem OCR Barang Bantuan Sosial — Dinas Sosial Tanjungpinang',
    'OCR Disaster Relief Inventory System — Social Services Dept.',
    'Magang',
    'OCR',
    'Sistem pengelolaan barang bantuan perlindungan sosial korban terdampak bencana berbasis website dengan Optical Character Recognition (OCR) — proyek Kerja Praktik 2025 di Dinas Sosial Kota Tanjungpinang.',
    'Web-based disaster relief inventory management system powered by Optical Character Recognition (OCR), built during the 2025 internship at Tanjungpinang Social Services Department.',
    '## Masalah\nPencatatan manual dokumen barang bantuan bencana rawan kesalahan input dan memperlambat distribusi pada situasi darurat.\n\n## Arsitektur & Stack\nAplikasi web berbasis **JavaScript** dan pipeline **OCR (Python)** untuk ekstraksi otomatis data barang bantuan ke dalam sistem inventaris.\n\n## Dampak\n- Mempercepat digitalisasi logistik bantuan perlindungan dan jaminan sosial\n- Mengurangi kesalahan pencatatan manual di lapangan',
    '## Problem\nManual entry of disaster relief supply records is error-prone and slows emergency distribution.\n\n## Architecture & Stack\nWeb application built with **JavaScript** and an **OCR** pipeline to automate supply record digitization.\n\n## Impact\n- Accelerated relief logistics tracking for Social Protection division\n- Reduced manual data-entry errors',
    NULL,
    'https://github.com/Shdyt13/Opctical-Character-Recognition-System',
    0,
    6,
    'published'
  ),
  (
    'telegrambot-gendigital',
    'Telegram CS & Ticketing Bot — Gendigital.id',
    'Telegram CS & Ticketing Bot — Gendigital.id',
    'Proyek Mandiri',
    'System',
    'Asisten layanan pelanggan Telegram resmi Gendigital.id berbasis Python dengan menu interaktif Inline Keyboard, alur konsultasi bertahap (tiket SQLite), human handoff + admin reply bridge, dan dukungan AI knowledge base.',
    'Official Gendigital.id Telegram customer service bot in Python featuring interactive Inline Keyboards, staged consultation tickets in SQLite, human handoff + admin reply bridge, and optional AI knowledge base.',
    '## Masalah\nKebutuhan respons layanan pelanggan yang cepat 24/7 dengan alur konsultasi terstruktur sebelum diteruskan ke admin.\n\n## Arsitektur & Stack\nDibangun dengan **Python** (`python-telegram-bot`) dan **SQLite** untuk manajemen tiket konsultasi, *rule-based engine*, serta *admin reply bridge*.\n\n## Fitur Utama\n- Navigasi menu interaktif Inline Keyboard\n- Pencatatan tiket konsultasi bertahap & human handoff\n- Dukungan AI opsional berbasis knowledge base',
    '## Problem\nNeeded responsive 24/7 customer consultation with structured intake before human handoff.\n\n## Architecture & Stack\nBuilt in **Python** (`python-telegram-bot`) with **SQLite** ticket persistence, rule-based routing, and an admin reply bridge.\n\n## Key Features\n- Interactive Inline Keyboard flows\n- Staged ticketing & seamless human handoff\n- Optional knowledge-base AI responses',
    NULL,
    'https://github.com/Shdyt13/telegrambot-gendigital',
    0,
    7,
    'published'
  ),
  (
    'sistem-monitoring-toko',
    'Sistem Monitoring Toko (Batch & Portal Supplier)',
    'Store Monitoring System (Batch & Supplier Portal)',
    'Proyek Mandiri',
    'Web App',
    'Sistem informasi web untuk memantau ketersediaan produk dan jam operasional toko, mencakup manajemen stok berbasis batch & tanggal kadaluarsa, portal supplier, dan katalog pelanggan dengan CodeIgniter 3, Bootstrap 5, dan Docker.',
    'Web-based store monitoring system covering batch & expiry stock management, supplier portal, and customer catalog built with CodeIgniter 3, Bootstrap 5, and Docker.',
    '## Masalah\nToko ritel membutuhkan pemantauan stok berbasis batch/kadaluarsa sekaligus koordinasi pasokan dengan supplier secara terpusat.\n\n## Arsitektur & Stack\nMenggunakan **PHP**, **CodeIgniter 3**, **Bootstrap 5 (Midnight Fuel Theme)**, dan **Docker** untuk deployment yang konsisten.\n\n## Fitur Utama\n- Manajemen stok berbasis batch & peringatan kadaluarsa\n- Portal supplier dan katalog ketersediaan produk pelanggan',
    '## Problem\nRetail stores need centralized batch/expiry stock tracking alongside supplier coordination.\n\n## Architecture & Stack\nBuilt with **PHP**, **CodeIgniter 3**, **Bootstrap 5**, and **Docker**.\n\n## Key Features\n- Batch & expiration date inventory monitoring\n- Supplier portal and live customer catalog',
    NULL,
    'https://github.com/Shdyt13/Sistem-Monitoring-Toko',
    0,
    8,
    'published'
  ),
  (
    'portofolio-laravel-filament',
    'Personal Portfolio & Dynamic CMS (Laravel 13 + Filament)',
    'Personal Portfolio & Dynamic CMS (Laravel 13 + Filament)',
    'Proyek Mandiri',
    'Web App',
    'Website portofolio personal & CMS berbasis Laravel 13 dan Filament untuk mengelola Proyek, Skill, Sertifikat, Layanan, dan Galeri secara dinamis dengan antarmuka dark-mode responsif serta form kontak SMTP Gmail.',
    'Personal portfolio website and CMS built with Laravel 13 and Filament to dynamically manage Projects, Skills, Certificates, Services, and Gallery with dark-mode UI and Gmail SMTP contact form.',
    '## Arsitektur & Stack\nDibangun menggunakan **PHP**, **Laravel 13**, dan **Filament** admin panel.\n\n## Fitur Utama\n- Manajemen dinamis Proyek, Skill, Sertifikat, Services, dan Galeri\n- Pengelolaan kategori fleksibel dan formulir kontak SMTP terintegrasi Gmail',
    '## Architecture & Stack\nBuilt with **PHP**, **Laravel 13**, and **Filament** admin panel.\n\n## Key Features\n- Dynamic management of Projects, Skills, Certificates, Services, and Gallery\n- Flexible categories and secure Gmail SMTP contact form',
    NULL,
    'https://github.com/Shdyt13/portofolio-laravel',
    0,
    9,
    'published'
  ),
  (
    'sipadu-pengaduan-masyarakat',
    'SIPADU — Sistem Informasi Pengaduan Masyarakat',
    'SIPADU — Public Complaint Information System',
    'Proyek Mandiri',
    'System',
    'Aplikasi web berbasis CodeIgniter 3 untuk mengelola pengaduan masyarakat dengan notifikasi WhatsApp otomatis, pembangkitan laporan PDF, dan deployment berbasis Docker.',
    'CodeIgniter 3 web application for managing public complaints with automated WhatsApp notifications, PDF report generation, and Dockerized deployment.',
    '## Arsitektur & Stack\nMenggunakan **PHP**, **CodeIgniter 3**, dan **Docker**.\n\n## Fitur Utama\n- Pengelolaan tiket pengaduan publik terstruktur\n- Notifikasi WhatsApp otomatis & ekspor dokumen PDF',
    '## Architecture & Stack\nBuilt with **PHP**, **CodeIgniter 3**, and **Docker**.\n\n## Key Features\n- Structured public complaint lifecycle\n- Automated WhatsApp notifications & PDF generation',
    NULL,
    'https://github.com/Shdyt13/Sistem-Informasi-Pengaduan-Masyarakat-SIPADU-',
    0,
    10,
    'published'
  ),
  (
    'cryptotrade-ai-eth',
    'CryptoTrade AI — Ethereum Multi-Step Forecasting',
    'CryptoTrade AI — Ethereum Multi-Step Forecasting',
    'Riset',
    'AI & ML',
    'Sistem peramalan deret waktu (time-series) untuk prediksi harga Ethereum (ETH) menggunakan metodologi Direct Multi-Step dengan arsitektur LSTM dan XGBoost.',
    'Robust time-series forecasting system for Ethereum (ETH) price prediction utilizing Direct Multi-Step methodology with LSTM and XGBoost.',
    '## Metodologi\nMenerapkan pendekatan *Direct Multi-Step* menggunakan kombinasi **Python**, **TensorFlow (LSTM)**, dan **XGBoost** untuk mengevaluasi akurasi prediksi pergerakan harga ETH.',
    '## Methodology\nApplies Direct Multi-Step forecasting combining **Python**, **TensorFlow (LSTM)**, and **XGBoost** to model Ethereum price trajectories.',
    NULL,
    'https://github.com/Shdyt13/CryptoTrade-AI',
    0,
    11,
    'published'
  ),
  (
    'tata-surya-interaktif',
    'Eksplorasi Interaktif Tata Surya (Data NASA)',
    'Interactive Solar System Explorer (NASA Data)',
    'Open Source',
    'Web App',
    'Eksplorasi interaktif Tata Surya berbasis web dengan data akurat NASA, navigasi kurva SVG, ambient glow dinamis, starfield canvas, kalkulator berat & usia di tiap planet, serta perbandingan planet.',
    'Interactive web-based Solar System explorer featuring accurate NASA data, SVG curve navigation, dynamic ambient glow, canvas starfield, planetary weight/age calculator, and planet comparison.',
    '## Arsitektur & Stack\nDibangun murni tanpa framework berat menggunakan **HTML5 & CSS3** dan **JavaScript (ES Modules)**.\n\n## Fitur Utama\n- Navigasi kurva SVG & starfield canvas interaktif\n- Kalkulator berat & usia di tiap planet berbasis data NASA\n- Fitur perbandingan karakteristik antar-planet',
    '## Architecture & Stack\nCrafted with vanilla **JavaScript (ES Modules)**, **HTML5 & CSS3**.\n\n## Key Features\n- Interactive SVG curve navigation & canvas starfield\n- Planetary weight & age calculator powered by NASA data\n- Side-by-side planet comparison',
    NULL,
    'https://github.com/Shdyt13/Tata-Surya',
    0,
    12,
    'published'
  );

-- 3. Relasi Many-to-Many (project_skills)
INSERT INTO project_skills (project_id, skill_id)
SELECT p.id, s.id FROM projects p JOIN skills s ON
  (p.slug = 'gendigital-web' AND s.name IN ('React', 'TypeScript', 'Tailwind CSS', 'Three.js', 'Cloudflare Workers', 'Cloudflare D1', 'PWA'))
  OR (p.slug = 'smart-inventory-management' AND s.name IN ('JavaScript', 'PWA', 'IndexedDB', 'AES-256-GCM', 'Cloudflare Workers', 'Cloudflare D1'))
  OR (p.slug = 'aplikasi-cek-hpp' AND s.name IN ('JavaScript', 'PWA', 'IndexedDB', 'AES-256-GCM'))
  OR (p.slug = 'optimizing-bitcoin-predictions' AND s.name IN ('Python', 'TensorFlow', 'XGBoost', 'Flask', 'React', 'Docker'))
  OR (p.slug = 'comparative-ocr-analysis' AND s.name IN ('Python', 'FastAPI', 'React', 'OCR (Tesseract/EasyOCR/PaddleOCR)'))
  OR (p.slug = 'ocr-bantuan-sosial-dinsos' AND s.name IN ('JavaScript', 'Python', 'OCR (Tesseract/EasyOCR/PaddleOCR)'))
  OR (p.slug = 'telegrambot-gendigital' AND s.name IN ('Python', 'SQLite'))
  OR (p.slug = 'sistem-monitoring-toko' AND s.name IN ('PHP', 'CodeIgniter 3', 'Bootstrap 5', 'Docker'))
  OR (p.slug = 'portofolio-laravel-filament' AND s.name IN ('PHP', 'Laravel', 'Filament'))
  OR (p.slug = 'sipadu-pengaduan-masyarakat' AND s.name IN ('PHP', 'CodeIgniter 3', 'Docker'))
  OR (p.slug = 'cryptotrade-ai-eth' AND s.name IN ('Python', 'TensorFlow', 'XGBoost'))
  OR (p.slug = 'tata-surya-interaktif' AND s.name IN ('HTML5 & CSS3', 'JavaScript'));
