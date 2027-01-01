import type {
  Certification,
  ContactMessage,
  ProfileSettings,
  Project,
  ServiceItem,
  Skill,
  SocialLink,
} from "../../shared/types";

export interface MediaItem {
  key: string;
  url: string;
  size: number;
  uploaded: string;
  contentType: string | null;
}

export interface ProfilePayload {
  full_name: string;
  headline_id: string;
  headline_en: string | null;
  summary_short_id: string;
  summary_short_en: string | null;
  summary_long_id: string | null;
  summary_long_en: string | null;
  availability_status: ProfileSettings["availability_status"];
  location: string | null;
  avatar_alt: string | null;
  avatar_scale: number;
  avatar_offset_y: number;
  avatar_backdrop_mode: ProfileSettings["avatar_backdrop_mode"];
  avatar_mask_bottom: 0 | 1;
  cv_url: string | null;
  contact_email: string;
  social_links: SocialLink[];
}

export interface CertificationPayload {
  title: string;
  issuer: string;
  issued_date: string;
  credential_id: string | null;
  credential_url: string | null;
  sort_order: number;
  is_visible: 0 | 1;
}

export interface ServicePayload {
  title_id: string;
  title_en: string | null;
  category: string | null;
  summary_id: string;
  summary_en: string | null;
  deliverables: string[];
  sort_order: number;
  is_visible: 0 | 1;
}

export interface SkillPayload {
  name: string;
  category: string;
  level: Skill["level"];
  icon_slug: string | null;
  sort_order: number;
  is_visible: 0 | 1;
}

export interface ProjectPayload {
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
  gallery_keys: string[];
  demo_url: string | null;
  repo_url: string | null;
  is_featured: 0 | 1;
  featured_order: number;
  status: Project["status"];
  skill_ids: number[];
}

export class ApiValidationError extends Error {
  fieldErrors?: Record<string, string[] | undefined>;
  constructor(message: string, fieldErrors?: Record<string, string[] | undefined>) {
    super(message);
    this.name = "ApiValidationError";
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: Record<string, string[] | undefined>;
  } & T;
  if (res.status === 401 && url.startsWith("/api/admin/")) {
    window.dispatchEvent(new CustomEvent("admin:unauthorized"));
  }
  if (!res.ok) {
    throw new ApiValidationError(
      data.error || `Request gagal (${res.status})`,
      data.details,
    );
  }
  return data;
}

export const authApi = {
  me: () =>
    requestJson<{
      authenticated: boolean;
      email?: string;
      method?: "cloudflare-access" | "session";
    }>("/api/auth/me"),
  login: (email: string, password: string) =>
    requestJson<{ ok: boolean; email: string }>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    requestJson<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    }),
};

export const adminApi = {
  getProfile: () =>
    requestJson<{ profile: ProfileSettings }>("/api/admin/profile"),

  updateProfile: (payload: ProfilePayload) =>
    requestJson<{ profile: ProfileSettings }>("/api/admin/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return requestJson<{ avatar_key: string; url: string }>(
      "/api/admin/profile/avatar",
      { method: "POST", body: form },
    );
  },

  uploadCv: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return requestJson<{ cv_key: string; url: string }>(
      "/api/admin/profile/cv",
      { method: "POST", body: form },
    );
  },

  listSkills: () => requestJson<{ skills: Skill[] }>("/api/admin/skills"),

  createSkill: (payload: SkillPayload) =>
    requestJson<{ skill: Skill }>("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateSkill: (id: number, payload: SkillPayload) =>
    requestJson<{ skill: Skill }>(`/api/admin/skills/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  deleteSkill: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/skills/${id}`, {
      method: "DELETE",
    }),

  listProjects: () =>
    requestJson<{ projects: Project[] }>("/api/admin/projects"),

  createProject: (payload: ProjectPayload) =>
    requestJson<{ project: Project }>("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateProject: (id: number, payload: ProjectPayload) =>
    requestJson<{ project: Project }>(`/api/admin/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  deleteProject: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${id}`, {
      method: "DELETE",
    }),

  listMedia: (prefix?: string) =>
    requestJson<{ items: MediaItem[] }>(
      prefix
        ? `/api/admin/media?prefix=${encodeURIComponent(prefix)}`
        : "/api/admin/media",
    ),

  uploadMedia: (file: File, folder = "projects") => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    return requestJson<{ key: string; url: string }>("/api/admin/media", {
      method: "POST",
      body: form,
    });
  },

  deleteMedia: (key: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/media?key=${encodeURIComponent(key)}`,
      { method: "DELETE" },
    ),

  listCertifications: () =>
    requestJson<{ certifications: Certification[] }>("/api/admin/certifications"),

  createCertification: (payload: CertificationPayload) =>
    requestJson<{ certification: Certification }>("/api/admin/certifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateCertification: (id: number, payload: CertificationPayload) =>
    requestJson<{ certification: Certification }>(
      `/api/admin/certifications/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    ),

  deleteCertification: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/certifications/${id}`, {
      method: "DELETE",
    }),

  listServices: () =>
    requestJson<{ services: ServiceItem[] }>("/api/admin/services"),

  createService: (payload: ServicePayload) =>
    requestJson<{ service: ServiceItem }>("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateService: (id: number, payload: ServicePayload) =>
    requestJson<{ service: ServiceItem }>(`/api/admin/services/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  deleteService: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${id}`, {
      method: "DELETE",
    }),

  listMessages: () =>
    requestJson<{ messages: ContactMessage[] }>("/api/admin/messages"),

  resendMessage: (id: number) =>
    requestJson<{
      ok: boolean;
      email_status: ContactMessage["email_status"];
      error_note: string | null;
    }>(`/api/admin/messages/${id}/resend`, { method: "POST" }),

  deleteMessage: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/messages/${id}`, {
      method: "DELETE",
    }),
};
