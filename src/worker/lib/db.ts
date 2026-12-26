import type {
  ProfileSettings,
  Project,
  ServiceItem,
  Skill,
  SocialLink,
} from "../../shared/types";

export interface RawProfileRow {
  id: number;
  full_name: string;
  headline_id: string;
  headline_en: string | null;
  summary_short_id: string;
  summary_short_en: string | null;
  summary_long_id: string | null;
  summary_long_en: string | null;
  availability_status: ProfileSettings["availability_status"];
  location: string | null;
  avatar_key: string | null;
  avatar_alt: string | null;
  avatar_scale: number;
  avatar_offset_y: number;
  avatar_backdrop_mode: ProfileSettings["avatar_backdrop_mode"];
  avatar_mask_bottom: number;
  cv_key: string | null;
  cv_url: string | null;
  contact_email: string;
  social_links_json: string;
  updated_at: string;
}

export interface RawProjectRow {
  id: number;
  slug: string;
  title_id: string;
  title_en: string | null;
  role_label: string | null;
  category: string | null;
  summary_id: string;
  summary_en: string | null;
  content_md_id: string | null;
  content_md_en: string | null;
  thumbnail_key: string | null;
  gallery_keys_json: string;
  demo_url: string | null;
  repo_url: string | null;
  is_featured: number;
  featured_order: number;
  status: Project["status"];
  created_at: string;
  updated_at: string;
}

export function mapProfileRow(
  row: RawProfileRow,
  includeEmail: boolean,
): ProfileSettings {
  let socialLinks: SocialLink[] = [];
  try {
    const parsed = JSON.parse(row.social_links_json || "[]");
    if (Array.isArray(parsed)) {
      socialLinks = parsed;
    }
  } catch {
    socialLinks = [];
  }

  const mapped: ProfileSettings = {
    id: row.id,
    full_name: row.full_name,
    headline_id: row.headline_id,
    headline_en: row.headline_en,
    summary_short_id: row.summary_short_id,
    summary_short_en: row.summary_short_en,
    summary_long_id: row.summary_long_id,
    summary_long_en: row.summary_long_en,
    availability_status: row.availability_status,
    location: row.location,
    avatar_key: row.avatar_key,
    avatar_alt: row.avatar_alt,
    avatar_scale: row.avatar_scale,
    avatar_offset_y: row.avatar_offset_y,
    avatar_backdrop_mode: row.avatar_backdrop_mode,
    avatar_mask_bottom: row.avatar_mask_bottom,
    cv_key: row.cv_key,
    cv_url: row.cv_url ?? null,
    social_links: socialLinks,
    updated_at: row.updated_at,
  };

  if (includeEmail) {
    mapped.contact_email = row.contact_email;
  }

  return mapped;
}

export function mapProjectRow(row: RawProjectRow, skills?: Skill[]): Project {
  let galleryKeys: string[] = [];
  try {
    const parsed = JSON.parse(row.gallery_keys_json || "[]");
    if (Array.isArray(parsed)) {
      galleryKeys = parsed;
    }
  } catch {
    galleryKeys = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    title_id: row.title_id,
    title_en: row.title_en,
    role_label: row.role_label,
    category: row.category,
    summary_id: row.summary_id,
    summary_en: row.summary_en,
    content_md_id: row.content_md_id,
    content_md_en: row.content_md_en,
    thumbnail_key: row.thumbnail_key,
    gallery_keys: galleryKeys,
    demo_url: row.demo_url,
    repo_url: row.repo_url,
    is_featured: row.is_featured,
    featured_order: row.featured_order,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    skills,
  };
}

export interface RawServiceRow {
  id: number;
  title_id: string;
  title_en: string | null;
  category: string | null;
  summary_id: string;
  summary_en: string | null;
  deliverables_json: string;
  sort_order: number;
  is_visible: number;
}

export function mapServiceRow(row: RawServiceRow): ServiceItem {
  let deliverables: string[] = [];
  try {
    const parsed = JSON.parse(row.deliverables_json || "[]");
    if (Array.isArray(parsed)) {
      deliverables = parsed.map(String);
    }
  } catch {
    deliverables = [];
  }
  return {
    id: row.id,
    title_id: row.title_id,
    title_en: row.title_en,
    category: row.category,
    summary_id: row.summary_id,
    summary_en: row.summary_en,
    deliverables,
    sort_order: row.sort_order,
    is_visible: row.is_visible,
  };
}

export async function attachSkillsToProjects(
  db: D1Database,
  rows: RawProjectRow[],
): Promise<Project[]> {
  if (rows.length === 0) return [];

  const projectIds = rows.map((r) => r.id);
  const placeholders = projectIds.map(() => "?").join(", ");
  const query = `
    SELECT ps.project_id, s.*
    FROM project_skills ps
    JOIN skills s ON s.id = ps.skill_id
    WHERE ps.project_id IN (${placeholders})
    ORDER BY s.sort_order ASC, s.name ASC
  `;

  const result = await db
    .prepare(query)
    .bind(...projectIds)
    .all<Skill & { project_id: number }>();

  const skillsByProject = new Map<number, Skill[]>();
  for (const row of result.results) {
    const { project_id, ...skill } = row;
    const list = skillsByProject.get(project_id) ?? [];
    list.push(skill);
    skillsByProject.set(project_id, list);
  }

  return rows.map((r) => mapProjectRow(r, skillsByProject.get(r.id) ?? []));
}
