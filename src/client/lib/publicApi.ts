import type {
  CareerEntry,
  Certification,
  ContactTopic,
  ProfileSettings,
  Project,
  ResearchPublication,
  ServiceItem,
  Skill,
} from "../../shared/types";

export interface PublicProfileBundle {
  profile: ProfileSettings;
  skills: Skill[];
  featured_projects: Project[];
  career_entries: CareerEntry[];
  research_publications: ResearchPublication[];
  certifications: Certification[];
  services: ServiceItem[];
  turnstile_site_key: string | null;
}

import { ApiValidationError } from "./api";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: Record<string, string[] | undefined>;
  } & T;
  if (!res.ok) {
    throw new ApiValidationError(
      data.error || `Request gagal (${res.status})`,
      data.details,
    );
  }
  return data;
}

export const publicApi = {
  getProfileBundle: () =>
    fetchJson<PublicProfileBundle>("/api/public/profile"),

  listProjects: (filters?: { category?: string; skill?: string }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.set("category", filters.category);
    if (filters?.skill) params.set("skill", filters.skill);
    const qs = params.toString();
    return fetchJson<{ projects: Project[] }>(
      qs ? `/api/public/projects?${qs}` : "/api/public/projects",
    );
  },

  getProjectBySlug: (slug: string) =>
    fetchJson<{ project: Project }>(
      `/api/public/projects/${encodeURIComponent(slug)}`,
    ),

  sendContact: (payload: {
    sender_name: string;
    sender_email: string;
    topic: ContactTopic;
    message: string;
    turnstile_token?: string;
    website?: string;
  }) =>
    fetchJson<{
      ok: boolean;
      id?: number;
      email_status?: string;
      message?: string;
    }>("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
};
