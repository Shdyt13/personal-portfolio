import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  GitBranch,
  MessageSquare,
} from "lucide-react";
import type { Project } from "../../shared/types";
import { publicApi } from "../lib/publicApi";
import { DICTIONARY, pickLocalized, type Lang } from "../lib/i18n";
import { navigate } from "../lib/router";
import { EASE_OUT_EXPO, MOTION_DURATION, MOTION_PRESS } from "../lib/motion";
import { NeumorphicCard } from "../components/NeumorphicCard";

interface ProjectDetailPageProps {
  slug: string;
  lang: Lang;
}

function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function ProjectDetailPage({ slug, lang }: ProjectDetailPageProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = DICTIONARY[lang].projects;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setLoading(true);
    setError(null);
    publicApi
      .getProjectBySlug(slug)
      .then((res) => setProject(res.project))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Proyek tidak ditemukan"),
      )
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const title = pickLocalized(lang, project.title_id, project.title_en);
    document.title = `${title} — Portfolio`;
  }, [project, lang]);

  const goToContact = () => {
    navigate("/");
    setTimeout(() => {
      document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <NeumorphicCard className="p-8 text-xs font-mono-data text-(--text-muted)">
          Memuat detail proyek...
        </NeumorphicCard>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <NeumorphicCard className="p-8 space-y-4">
          <p className="text-sm text-(--status-closed)">
            {error || "Proyek tidak ditemukan."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="neu-button px-4 py-2 text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {t.backToPortfolio}
          </button>
        </NeumorphicCard>
      </div>
    );
  }

  const title = pickLocalized(lang, project.title_id, project.title_en);
  const summary = pickLocalized(lang, project.summary_id, project.summary_en);
  const publishedDate = formatDate(project.updated_at || project.created_at, lang);
  const statusText = lang === "id" ? "Selesai" : "Shipped";

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT_EXPO }}
      className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8"
    >
      {/* Back link */}
      <motion.button
        type="button"
        whileTap={MOTION_PRESS}
        onClick={() => navigate("/")}
        className="text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{lang === "id" ? "Semua Portofolio" : "All Projects"}</span>
      </motion.button>

      {/* Top Header Block (Clean, Concise Summary — No Long Essay) */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pill-emerald px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {statusText}
          </span>
          <span className="font-mono-data text-xs uppercase tracking-wider text-(--text-muted)">
            {[project.category, project.role_label].filter(Boolean).join(" / ")}
            {publishedDate
              ? ` · ${lang === "id" ? "Dipublikasikan" : "Published"} ${publishedDate}`
              : ""}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight tracking-tight">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-(--text-secondary) leading-relaxed max-w-3xl">
          {summary}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-(--accent) text-white hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{lang === "id" ? "Lihat Demo" : "Live Demo"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}

          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className={
                project.demo_url
                  ? "neu-button rounded-full! px-5 py-2.5 text-xs sm:text-sm font-semibold text-(--text-primary) inline-flex items-center gap-2"
                  : "inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-(--accent) text-white hover:opacity-90 transition-opacity"
              }
            >
              <GitBranch className="w-4 h-4" />
              <span>{lang === "id" ? "Lihat Repository" : "View Repository"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}

          <button
            type="button"
            onClick={goToContact}
            className="neu-button rounded-full! px-5 py-2.5 text-xs sm:text-sm font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-(--accent)" />
            <span>
              {lang === "id"
                ? "Diskusikan Proyek Serupa"
                : "Discuss Similar Project"}
            </span>
          </button>
        </div>
      </header>

      {/* Main Showcase Visual */}
      <NeumorphicCard className="p-2.5 sm:p-3 overflow-hidden">
        {project.thumbnail_key ? (
          <img
            src={`/media/${project.thumbnail_key}`}
            alt={title}
            className="w-full rounded-2xl object-cover max-h-135"
          />
        ) : (
          <div className="rounded-2xl overflow-hidden border border-(--border-hairline) grid grid-cols-1 md:grid-cols-12 min-h-75 sm:min-h-90">
            <div className="md:col-span-5 p-6 sm:p-8 bg-(--bg-surface-subtle) dot-grid-bg flex flex-col justify-between gap-4">
              <span className="pill-emerald self-start px-2.5 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {project.category || "Showcase"}
              </span>
              <div className="space-y-2">
                <p className="font-mono-data text-xs text-(--text-muted)">
                  /{project.slug}
                </p>
                <p className="font-display text-lg font-bold text-(--text-primary)">
                  {project.role_label || "Portfolio Project"}
                </p>
              </div>
            </div>

            <div className="md:col-span-7 p-6 sm:p-10 bg-(--bg-surface) flex flex-col justify-center gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
                {title}
              </h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                {summary}
              </p>
            </div>
          </div>
        )}
      </NeumorphicCard>

      {/* Gallery (if uploaded) */}
      {project.gallery_keys.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {project.gallery_keys.map((key) => (
            <NeumorphicCard key={key} inset className="p-2.5">
              <img
                src={`/media/${key}`}
                alt={title}
                loading="lazy"
                className="w-full rounded-xl object-cover"
              />
            </NeumorphicCard>
          ))}
        </div>
      )}

      {/* Bottom Tech Stack Card */}
      {(project.skills ?? []).length > 0 && (
        <NeumorphicCard className="p-5 sm:p-6 space-y-3">
          <span className="font-mono-data text-[11px] uppercase tracking-widest text-(--text-muted) block">
            {lang === "id" ? "Teknologi yang Digunakan" : "Technologies Used"}
          </span>
          <div className="flex flex-wrap gap-2">
            {(project.skills ?? []).map((skill) => (
              <span
                key={skill.id}
                className="tech-chip px-3 py-1.5 font-mono-data text-xs"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </NeumorphicCard>
      )}
    </motion.article>
  );
}
