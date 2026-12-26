-- Migration 0007: D1 fallback media storage (used when Cloudflare R2 is not bound)
CREATE TABLE IF NOT EXISTS media_assets (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  data BLOB NOT NULL,
  cache_control TEXT NOT NULL DEFAULT 'public, max-age=31536000, immutable',
  uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
