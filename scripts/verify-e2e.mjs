/**
 * Comprehensive End-to-End User Testing Suite for Personal Portfolio & Headless CMS.
 */

const BASE = process.env.BASE_URL || "http://127.0.0.1:8787";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

async function run() {
  // 1. Health & Security Headers
  const healthRes = await fetch(`${BASE}/api/health`);
  assert(healthRes.status === 200, "GET /api/health returns 200");
  assert(
    healthRes.headers.get("x-content-type-options") === "nosniff",
    "Security header X-Content-Type-Options: nosniff present",
  );
  assert(
    healthRes.headers.get("x-frame-options") === "DENY",
    "Security header X-Frame-Options: DENY present",
  );
  const health = await healthRes.json();
  assert(health.ok === true, "D1 health check ok === true");

  // 2. Public profile bundle (no contact_email leak, skills, certs, services loaded)
  const pubProfileRes = await fetch(`${BASE}/api/public/profile`);
  assert(pubProfileRes.status === 200, "GET /api/public/profile returns 200");
  const pubProfile = await pubProfileRes.json();
  assert(
    pubProfile.profile && pubProfile.profile.contact_email === undefined,
    "Public profile does NOT expose raw contact_email",
  );
  assert(
    Array.isArray(pubProfile.skills) && pubProfile.skills.length >= 20,
    `Public skills loaded (${pubProfile.skills?.length})`,
  );
  assert(
    Array.isArray(pubProfile.services) && pubProfile.services.length > 0,
    `Public services loaded (${pubProfile.services?.length})`,
  );

  // 3. Public projects, category filter, skill filter & detail
  const projRes = await fetch(`${BASE}/api/public/projects`);
  assert(projRes.status === 200, "GET /api/public/projects returns 200");
  const projData = await projRes.json();
  assert(
    projData.projects.length >= 10,
    `Published GitHub projects loaded (${projData.projects.length})`,
  );

  const filteredRes = await fetch(
    `${BASE}/api/public/projects?category=AI%20%26%20ML`,
  );
  assert(filteredRes.status === 200, "GET /api/public/projects?category=... returns 200");
  const filteredData = await filteredRes.json();
  assert(filteredData.projects.length > 0, "Category filter returns matching projects");

  const detailRes = await fetch(`${BASE}/api/public/projects/gendigital-web`);
  assert(detailRes.status === 200, "GET /api/public/projects/gendigital-web returns 200");

  // 4. Honeypot silent accept
  const honeypotRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender_name: "Bot Tester",
      sender_email: "bot@example.com",
      topic: "Lainnya",
      message: "This is a bot message that should trigger honeypot.",
      website: "https://spam.example.com",
    }),
  });
  assert(honeypotRes.status === 200, "POST /api/contact honeypot returns 200 silent accept");

  // 5. Validation rejection on invalid contact payload
  const badContactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender_name: "A",
      sender_email: "not-an-email",
      topic: "Rekrutmen",
      message: "short",
    }),
  });
  assert(badContactRes.status === 400, "POST /api/contact rejects invalid payload (400)");

  // 6. Real contact form submission -> D1 persistence + Admin Inbox check
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sender_name: "E2E Verifier",
      sender_email: "verifier@example.com",
      topic: "Rekrutmen",
      message: "Halo, ini adalah pengujian end-to-end formulir kontak sebelum deploy.",
    }),
  });
  assert(contactRes.status === 201, "POST /api/contact persists message (201)");
  const contactData = await contactRes.json();
  assert(typeof contactData.id === "number", "Contact message returned numeric D1 id");

  const inboxRes = await fetch(`${BASE}/api/admin/messages`);
  assert(inboxRes.status === 200, "GET /api/admin/messages returns 200");
  const inboxData = await inboxRes.json();
  assert(
    inboxData.messages.some((m) => m.id === contactData.id),
    "Submitted contact message appears in Admin Inbox",
  );

  // 7. Admin CMS endpoints (Certifications, Services, Export)
  const certsRes = await fetch(`${BASE}/api/admin/certifications`);
  assert(certsRes.status === 200, "GET /api/admin/certifications returns 200");

  const servicesRes = await fetch(`${BASE}/api/admin/services`);
  assert(servicesRes.status === 200, "GET /api/admin/services returns 200");

  const exportRes = await fetch(`${BASE}/api/admin/export`);
  assert(exportRes.status === 200, "GET /api/admin/export returns 200");
  const exportData = await exportRes.json();
  assert(
    exportData.tables &&
      Array.isArray(exportData.tables.profile_settings) &&
      Array.isArray(exportData.tables.projects) &&
      Array.isArray(exportData.tables.services) &&
      Array.isArray(exportData.tables.certifications),
    "1-click JSON export contains all D1 tables (including services & certifications)",
  );

  // 8. Edge HTMLRewriter SEO (OG + JSON-LD Person & CreativeWork)
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert(homeHtml.includes('property="og:title"'), "Home HTML has og:title");
  assert(homeHtml.includes('rel="canonical"'), "Home HTML has canonical link");
  assert(homeHtml.includes('"@type":"Person"'), "Home HTML has Person JSON-LD");

  const projHtml = await (await fetch(`${BASE}/projects/gendigital-web`)).text();
  assert(projHtml.includes('"@type":"CreativeWork"'), "Project HTML has CreativeWork JSON-LD");

  // 9. Sitemap XML
  const sitemapText = await (await fetch(`${BASE}/sitemap.xml`)).text();
  assert(
    sitemapText.includes("/projects/gendigital-web"),
    "GET /sitemap.xml includes published GitHub project URL",
  );

  console.log("\nALL USER TESTING CHECKS PASSED (0 BUGS).");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
