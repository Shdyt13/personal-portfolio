export interface MediaObjectResult {
  body: ReadableStream | Uint8Array<ArrayBuffer>;
  contentType: string;
  cacheControl: string;
  etag: string;
}

export interface MediaListItem {
  key: string;
  url: string;
  size: number;
  uploaded: string;
  contentType: string | null;
}

type MediaEnv = Env & { MEDIA?: R2Bucket };

const MAX_D1_MEDIA_BYTES = 950 * 1024; // ~950 KB safe cap for D1 BLOB rows

export class MediaTooLargeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaTooLargeError";
  }
}

export async function putMedia(
  env: MediaEnv,
  key: string,
  file: File,
  cacheControl = "public, max-age=31536000, immutable",
): Promise<void> {
  if (env.MEDIA) {
    await env.MEDIA.put(key, file.stream(), {
      httpMetadata: {
        contentType: file.type,
        cacheControl,
      },
    });
    return;
  }

  if (file.size > MAX_D1_MEDIA_BYTES) {
    throw new MediaTooLargeError(
      "Ukuran file melebihi batas penyimpanan D1 (maks. 950 KB). Kompres gambar terlebih dahulu atau aktifkan Cloudflare R2.",
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  await env.DB.prepare(
    `INSERT INTO media_assets (key, content_type, size, data, cache_control, uploaded_at)
     VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET
       content_type = excluded.content_type,
       size = excluded.size,
       data = excluded.data,
       cache_control = excluded.cache_control,
       uploaded_at = CURRENT_TIMESTAMP`,
  )
    .bind(key, file.type || "application/octet-stream", bytes.byteLength, bytes, cacheControl)
    .run();
}

export async function getMedia(
  env: MediaEnv,
  key: string,
): Promise<MediaObjectResult | null> {
  if (env.MEDIA) {
    const object = await env.MEDIA.get(key);
    if (!object) return null;
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    return {
      body: object.body,
      contentType: headers.get("content-type") || "application/octet-stream",
      cacheControl:
        headers.get("cache-control") || "public, max-age=31536000, immutable",
      etag: object.httpEtag,
    };
  }

  const row = await env.DB.prepare(
    "SELECT content_type, size, data, cache_control, uploaded_at FROM media_assets WHERE key = ?",
  )
    .bind(key)
    .first<{
      content_type: string;
      size: number;
      data: number[] | ArrayBuffer | Uint8Array;
      cache_control: string;
      uploaded_at: string;
    }>();

  if (!row || !row.data) return null;

  const rawBytes =
    row.data instanceof Uint8Array
      ? row.data
      : row.data instanceof ArrayBuffer
        ? new Uint8Array(row.data)
        : new Uint8Array(row.data);

  const buffer = new ArrayBuffer(rawBytes.byteLength);
  const body = new Uint8Array(buffer);
  body.set(rawBytes);

  return {
    body,
    contentType: row.content_type || "application/octet-stream",
    cacheControl: row.cache_control || "public, max-age=31536000, immutable",
    etag: `"d1-${row.size}-${row.uploaded_at}"`,
  };
}

export async function deleteMedia(env: MediaEnv, key: string): Promise<void> {
  if (env.MEDIA) {
    await env.MEDIA.delete(key);
    return;
  }
  await env.DB.prepare("DELETE FROM media_assets WHERE key = ?").bind(key).run();
}

export async function listMedia(
  env: MediaEnv,
  prefix?: string,
): Promise<MediaListItem[]> {
  if (env.MEDIA) {
    const listed = await env.MEDIA.list({ prefix, limit: 100 });
    return listed.objects
      .map((obj) => ({
        key: obj.key,
        url: `/media/${obj.key}`,
        size: obj.size,
        uploaded: obj.uploaded.toISOString(),
        contentType: obj.httpMetadata?.contentType ?? null,
      }))
      .sort((a, b) => (a.uploaded < b.uploaded ? 1 : -1));
  }

  const query = prefix
    ? env.DB.prepare(
        "SELECT key, size, content_type, uploaded_at FROM media_assets WHERE key LIKE ? ORDER BY uploaded_at DESC LIMIT 100",
      ).bind(`${prefix}%`)
    : env.DB.prepare(
        "SELECT key, size, content_type, uploaded_at FROM media_assets ORDER BY uploaded_at DESC LIMIT 100",
      );

  const rows = await query.all<{
    key: string;
    size: number;
    content_type: string;
    uploaded_at: string;
  }>();

  return rows.results.map((r) => ({
    key: r.key,
    url: `/media/${r.key}`,
    size: r.size,
    uploaded: r.uploaded_at,
    contentType: r.content_type ?? null,
  }));
}
