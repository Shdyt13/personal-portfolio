import { z } from "zod";

export const AvailabilityStatusSchema = z.enum([
  "open",
  "limited",
  "closed",
  "hidden",
]);
export type AvailabilityStatus = z.infer<typeof AvailabilityStatusSchema>;

export const AvatarBackdropModeSchema = z.enum([
  "grid",
  "editorial_text",
  "solid_soft",
]);
export type AvatarBackdropMode = z.infer<typeof AvatarBackdropModeSchema>;

export const SkillLevelSchema = z.enum(["core", "working", "exploring"]);
export type SkillLevel = z.infer<typeof SkillLevelSchema>;

export const ProjectStatusSchema = z.enum(["draft", "published", "archived"]);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const ContactTopicSchema = z.enum([
  "Rekrutmen",
  "Riset",
  "Proyek",
  "Lainnya",
]);
export type ContactTopic = z.infer<typeof ContactTopicSchema>;

export const EmailStatusSchema = z.enum(["pending", "sent", "failed"]);
export type EmailStatus = z.infer<typeof EmailStatusSchema>;

export const SocialLinkSchema = z.object({
  label: z.string().trim().min(1).max(40),
  url: z.string().trim().url().max(300),
});
export type SocialLink = z.infer<typeof SocialLinkSchema>;

export interface ProfileSettings {
  id: number;
  full_name: string;
  headline_id: string;
  headline_en: string | null;
  summary_short_id: string;
  summary_short_en: string | null;
  summary_long_id: string | null;
  summary_long_en: string | null;
  availability_status: AvailabilityStatus;
  location: string | null;
  avatar_key: string | null;
  avatar_alt: string | null;
  avatar_scale: number;
  avatar_offset_y: number;
  avatar_backdrop_mode: AvatarBackdropMode;
  avatar_mask_bottom: number;
  cv_key: string | null;
  cv_url: string | null;
  contact_email?: string;
  social_links: SocialLink[];
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  level: SkillLevel;
  icon_slug: string | null;
  sort_order: number;
  is_visible: number;
}

export interface Project {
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
  gallery_keys: string[];
  demo_url: string | null;
  repo_url: string | null;
  is_featured: number;
  featured_order: number;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  skills?: Skill[];
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  topic: string | null;
  message: string;
  email_status: EmailStatus;
  error_note: string | null;
  created_at: string;
}

export interface CareerEntry {
  id: number;
  entry_type: "work" | "internship" | "education";
  organization: string;
  role_id: string;
  role_en: string | null;
  period_label: string;
  location: string | null;
  description_id: string | null;
  description_en: string | null;
  sort_order: number;
  is_visible: number;
}

export interface ResearchPublication {
  id: number;
  title_id: string;
  title_en: string | null;
  venue: string | null;
  publication_status: "published" | "in_review" | "preprint" | "ongoing";
  year: number | null;
  abstract_id: string | null;
  abstract_en: string | null;
  methodology_id: string | null;
  methodology_en: string | null;
  paper_url: string | null;
  sort_order: number;
  is_visible: number;
}

export interface Certification {
  id: number;
  title: string;
  issuer: string;
  issued_date: string;
  credential_id: string | null;
  credential_url: string | null;
  sort_order: number;
  is_visible: number;
}

export interface ServiceItem {
  id: number;
  title_id: string;
  title_en: string | null;
  category: string | null;
  summary_id: string;
  summary_en: string | null;
  deliverables: string[];
  sort_order: number;
  is_visible: number;
}

export const ProfileUpdateSchema = z.object({
  full_name: z.string().trim().min(1).max(120),
  headline_id: z.string().trim().min(1).max(200),
  headline_en: z.string().trim().max(200).nullable().optional(),
  summary_short_id: z.string().trim().min(1).max(400),
  summary_short_en: z.string().trim().max(400).nullable().optional(),
  summary_long_id: z.string().trim().max(3000).nullable().optional(),
  summary_long_en: z.string().trim().max(3000).nullable().optional(),
  availability_status: AvailabilityStatusSchema,
  location: z.string().trim().max(120).nullable().optional(),
  avatar_alt: z.string().trim().max(200).nullable().optional(),
  avatar_scale: z.number().min(0.85).max(1.3),
  avatar_offset_y: z.number().int().min(-40).max(40),
  avatar_backdrop_mode: AvatarBackdropModeSchema,
  avatar_mask_bottom: z.union([z.literal(0), z.literal(1)]),
  cv_url: z.string().trim().url().max(500).nullable().optional().or(z.literal("")),
  contact_email: z.string().trim().email().max(160),
  social_links: z.array(SocialLinkSchema).max(12),
});

export const CertificationInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  issuer: z.string().trim().min(1).max(120),
  issued_date: z.string().trim().min(1).max(40),
  credential_id: z.string().trim().max(120).nullable().optional(),
  credential_url: z.string().trim().url().max(400).nullable().optional().or(z.literal("")),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.union([z.literal(0), z.literal(1)]).default(1),
});

export const ServiceInputSchema = z.object({
  title_id: z.string().trim().min(1).max(160),
  title_en: z.string().trim().max(160).nullable().optional(),
  category: z.string().trim().max(80).nullable().optional(),
  summary_id: z.string().trim().min(1).max(1500),
  summary_en: z.string().trim().max(1500).nullable().optional(),
  deliverables: z.array(z.string().trim().min(1).max(80)).max(8).default([]),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.union([z.literal(0), z.literal(1)]).default(1),
});

export const SkillInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(80),
  level: SkillLevelSchema.default("working"),
  icon_slug: z.string().trim().max(60).nullable().optional(),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_visible: z.union([z.literal(0), z.literal(1)]).default(1),
});

export const ProjectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug harus huruf kecil, angka, dan tanda hubung"),
  title_id: z.string().trim().min(1).max(160),
  title_en: z.string().trim().max(160).nullable().optional(),
  role_label: z.string().trim().max(60).nullable().optional(),
  category: z.string().trim().max(60).nullable().optional(),
  summary_id: z.string().trim().min(1).max(2500),
  summary_en: z.string().trim().max(2500).nullable().optional(),
  content_md_id: z.string().max(40000).nullable().optional(),
  content_md_en: z.string().max(40000).nullable().optional(),
  thumbnail_key: z.string().trim().max(300).nullable().optional(),
  gallery_keys: z.array(z.string().trim().max(300)).max(12).default([]),
  demo_url: z.string().trim().url().max(300).nullable().optional().or(z.literal("")),
  repo_url: z.string().trim().url().max(300).nullable().optional().or(z.literal("")),
  is_featured: z.union([z.literal(0), z.literal(1)]).default(0),
  featured_order: z.number().int().min(0).max(9999).default(0),
  status: ProjectStatusSchema.default("draft"),
  skill_ids: z.array(z.number().int().positive()).default([]),
});

export const ContactFormSchema = z.object({
  sender_name: z.string().trim().min(2).max(100),
  sender_email: z.string().trim().email().max(160),
  topic: ContactTopicSchema.default("Lainnya"),
  message: z.string().trim().min(10).max(4000),
  turnstile_token: z.string().optional(),
  website: z.string().optional(), // honeypot field
});
