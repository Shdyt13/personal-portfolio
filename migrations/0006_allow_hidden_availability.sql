-- Migration 0006: Tambahkan opsi 'hidden' pada availability_status di profile_settings

CREATE TABLE profile_settings_new (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  full_name TEXT NOT NULL,
  headline_id TEXT NOT NULL,
  headline_en TEXT,
  summary_short_id TEXT NOT NULL,
  summary_short_en TEXT,
  summary_long_id TEXT,
  summary_long_en TEXT,
  availability_status TEXT NOT NULL DEFAULT 'open' CHECK (availability_status IN ('open', 'limited', 'closed', 'hidden')),
  location TEXT,
  avatar_key TEXT,
  avatar_alt TEXT,
  avatar_scale REAL NOT NULL DEFAULT 1.0,
  avatar_offset_y INTEGER NOT NULL DEFAULT 0,
  avatar_backdrop_mode TEXT NOT NULL DEFAULT 'grid' CHECK (avatar_backdrop_mode IN ('grid', 'editorial_text', 'solid_soft')),
  avatar_mask_bottom INTEGER NOT NULL DEFAULT 1 CHECK (avatar_mask_bottom IN (0, 1)),
  cv_key TEXT,
  cv_url TEXT,
  contact_email TEXT NOT NULL,
  social_links_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO profile_settings_new (
  id, full_name, headline_id, headline_en, summary_short_id, summary_short_en,
  summary_long_id, summary_long_en, availability_status, location, avatar_key,
  avatar_alt, avatar_scale, avatar_offset_y, avatar_backdrop_mode,
  avatar_mask_bottom, cv_key, cv_url, contact_email, social_links_json, updated_at
)
SELECT
  id, full_name, headline_id, headline_en, summary_short_id, summary_short_en,
  summary_long_id, summary_long_en, availability_status, location, avatar_key,
  avatar_alt, avatar_scale, avatar_offset_y, avatar_backdrop_mode,
  avatar_mask_bottom, cv_key, cv_url, contact_email, social_links_json, updated_at
FROM profile_settings;

DROP TABLE profile_settings;
ALTER TABLE profile_settings_new RENAME TO profile_settings;
