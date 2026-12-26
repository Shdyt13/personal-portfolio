-- Migration 0005: Ubah literal '\n' dari seed SQLite menjadi newline asli char(10)

UPDATE projects
SET
  content_md_id = REPLACE(content_md_id, '\n', char(10)),
  content_md_en = REPLACE(content_md_en, '\n', char(10))
WHERE content_md_id LIKE '%\n%' OR content_md_en LIKE '%\n%';
