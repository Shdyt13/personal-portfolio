import { Hono } from "hono";
import type { AppEnv } from "./types";
import { logEvent } from "./lib/logger";
import { escapeHtml } from "./lib/security";
import { getMedia } from "./lib/storage";
import { publicRoutes } from "./routes/public";
import { adminRoutes } from "./routes/admin";
import { authRoutes } from "./routes/auth";

const app = new Hono<AppEnv>();

// Request ID + canonical www->apex redirect + security headers + structured logging middleware
app.use("*", async (c, next) => {
  const reqUrl = new URL(c.req.url);
  if (reqUrl.hostname === "www.saparhidayat.my.id") {
    reqUrl.hostname = "saparhidayat.my.id";
    return c.redirect(reqUrl.toString(), 301);
  }

  const requestId = crypto.randomUUID();
  c.set("requestId", requestId);
  const start = Date.now();
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  logEvent("info", "http_request", {
    requestId,
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    durationMs: Date.now() - start,
  });
});

// Global error handler
app.onError((err, c) => {
  logEvent("error", "unhandled_worker_error", {
    requestId: c.get("requestId"),
    path: c.req.path,
    message: err.message,
  });
  return c.json({ error: "Internal server error" }, 500);
});

// Health check
app.get("/api/health", async (c) => {
  const dbCheck = await c.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  return c.json({
    ok: dbCheck?.ok === 1,
    environment: c.env.ENVIRONMENT,
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.route("/api/auth", authRoutes);
app.route("/api", publicRoutes);
app.route("/api/admin", adminRoutes);

// Fixed CV route: redirects to Google Drive CV URL if configured, otherwise falls back to R2 PDF
app.get("/cv", async (c) => {
  const row = await c.env.DB.prepare(
    "SELECT cv_url, cv_key, full_name FROM profile_settings WHERE id = 1",
  ).first<{ cv_url: string | null; cv_key: string | null; full_name: string }>();

  if (row?.cv_url) {
    return c.redirect(row.cv_url, 302);
  }

  if (!row?.cv_key) {
    return c.json({ error: "Link CV Drive belum diatur di CMS" }, 404);
  }

  const object = await getMedia(c.env, row.cv_key);
  if (!object) {
    return c.json({ error: "File CV tidak ditemukan" }, 404);
  }

  const safeName = row.full_name.replace(/[^a-z0-9-_ ]/gi, "").trim() || "CV";
  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `inline; filename="${safeName} - CV.pdf"`);
  headers.set("ETag", object.etag);

  return new Response(object.body, { headers });
});

// Public media streaming route (R2 or D1 fallback) with immutable caching
app.get("/media/*", async (c) => {
  const key = c.req.path.replace(/^\/media\//, "");
  if (!key || key.includes("..")) {
    return c.json({ error: "Invalid media key" }, 400);
  }

  const object = await getMedia(c.env, key);
  if (!object) {
    return c.json({ error: "Asset tidak ditemukan" }, 404);
  }

  const headers = new Headers();
  headers.set("Content-Type", object.contentType);
  headers.set("Cache-Control", object.cacheControl);
  headers.set("ETag", object.etag);

  return new Response(object.body, { headers });
});

// Dynamic sitemap.xml
app.get("/sitemap.xml", async (c) => {
  const siteUrl = (c.env.SITE_URL || new URL(c.req.url).origin).replace(/\/$/, "");
  const rows = await c.env.DB.prepare(
    "SELECT slug, updated_at FROM projects WHERE status = 'published' ORDER BY updated_at DESC",
  ).all<{ slug: string; updated_at: string }>();

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `<url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...rows.results.map(
      (r) =>
        `<url><loc>${siteUrl}/projects/${encodeURIComponent(r.slug)}</loc><lastmod>${r.updated_at.slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.join("\n  ")}\n</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
});

// Fallback to Cloudflare Workers Static Assets (SPA) with Edge OG + JSON-LD SEO injection
app.all("*", async (c) => {
  if (!c.env.ASSETS) {
    return c.json({ error: "Not found" }, 404);
  }

  const assetResponse = await c.env.ASSETS.fetch(c.req.raw);
  const contentType = assetResponse.headers.get("content-type") || "";
  const pathname = new URL(c.req.url).pathname;

  // Prevent search engines from indexing /admin routes
  if (c.req.method === "GET" && contentType.includes("text/html") && pathname.startsWith("/admin")) {
    return new HTMLRewriter()
      .on("meta[name='robots']", {
        element(el) {
          el.setAttribute("content", "noindex, nofollow");
        },
      })
      .on("title", {
        element(el) {
          el.setInnerContent("Studio Admin — Sapar Hidayat. S");
        },
      })
      .transform(assetResponse);
  }

  // Inject dynamic Open Graph, Twitter Card & JSON-LD only for public HTML routes
  if (c.req.method !== "GET" || !contentType.includes("text/html")) {
    return assetResponse;
  }

  const siteUrl = (c.env.SITE_URL || new URL(c.req.url).origin).replace(/\/$/, "");
  const canonicalUrl = `${siteUrl}${pathname === "/" ? "" : pathname}`;

  const profile = await c.env.DB.prepare(
    "SELECT full_name, headline_id, summary_short_id, location, avatar_key, social_links_json FROM profile_settings WHERE id = 1",
  ).first<{
    full_name: string;
    headline_id: string;
    summary_short_id: string;
    location: string | null;
    avatar_key: string | null;
    social_links_json: string;
  }>();

  const ownerName = profile?.full_name || "Sapar Hidayat. S";
  let pageTitle = profile
    ? `${ownerName} — ${profile.headline_id}`
    : "Sapar Hidayat. S — Software Engineer";
  let pageDesc =
    profile?.summary_short_id ||
    "Portofolio resmi Sapar Hidayat. S — Software Engineer berfokus pada Full-Stack Web, Cloudflare Edge, dan Applied AI.";
  let ogImage = profile?.avatar_key
    ? `${siteUrl}/media/${profile.avatar_key}`
    : `${siteUrl}/shortcut-s-512.png`;
  let jsonLd: Record<string, unknown> | null = null;

  const projectMatch = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (projectMatch) {
    const slug = decodeURIComponent(projectMatch[1]);
    const project = await c.env.DB.prepare(
      "SELECT title_id, summary_id, thumbnail_key FROM projects WHERE slug = ? AND status = 'published'",
    )
      .bind(slug)
      .first<{ title_id: string; summary_id: string; thumbnail_key: string | null }>();

    if (project) {
      pageTitle = `${project.title_id} — ${ownerName}`;
      pageDesc = project.summary_id;
      if (project.thumbnail_key) {
        ogImage = `${siteUrl}/media/${project.thumbnail_key}`;
      }
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: project.title_id,
        description: project.summary_id,
        url: canonicalUrl,
        image: ogImage,
        author: {
          "@type": "Person",
          name: ownerName,
          url: siteUrl,
        },
      };
    }
  } else {
    let sameAs: string[] = [];
    try {
      const parsed = JSON.parse(profile?.social_links_json || "[]") as { url?: string }[];
      sameAs = parsed.map((s) => s.url).filter((u): u is string => Boolean(u));
    } catch {
      sameAs = [];
    }
    jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: ownerName,
          alternateName: ["Sapar Hidayat", "Sapar Hidayat. S", "Shdyt13"],
          jobTitle: profile?.headline_id || "Software Engineer",
          description: pageDesc,
          url: siteUrl,
          image: ogImage,
          ...(profile?.location
            ? {
                homeLocation: {
                  "@type": "Place",
                  name: profile.location,
                },
              }
            : {}),
          ...(sameAs.length > 0 ? { sameAs } : {}),
        },
        {
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          name: `${ownerName} — Portfolio`,
          url: siteUrl,
          description: pageDesc,
          inLanguage: ["id-ID", "en-US"],
          publisher: { "@id": `${siteUrl}/#person` },
        },
      ],
    };
  }

  const headTags = [
    `<meta name="description" content="${escapeHtml(pageDesc)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(ownerName)} — Portfolio" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta property="og:type" content="${projectMatch ? "article" : "website"}" />`,
    `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(pageDesc)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(pageDesc)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`
      : "",
  ]
    .filter(Boolean)
    .join("\n    ");

  return new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(pageTitle);
      },
    })
    .on("head", {
      element(el) {
        el.append(`\n    ${headTags}\n`, { html: true });
      },
    })
    .transform(assetResponse);
});

export default app;
