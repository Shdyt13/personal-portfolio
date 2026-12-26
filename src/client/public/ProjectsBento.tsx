import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, GitBranch, X } from "lucide-react";
import type { Project } from "../../shared/types";
import { DICTIONARY, pickLocalized, type Lang } from "../lib/i18n";
import {
  EASE_OUT_EXPO,
  MOTION_DURATION,
  MOTION_PRESS,
  MOTION_SPRING,
} from "../lib/motion";
import { navigate } from "../lib/router";
import { NeumorphicCard } from "../components/NeumorphicCard";

interface ProjectsBentoProps {
  projects: Project[];
  lang: Lang;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  activeSkill: string | null;
  onClearSkill: () => void;
}

export function ProjectsBento({
  projects,
  lang,
  selectedCategory,
  onSelectCategory,
  activeSkill,
  onClearSkill,
}: ProjectsBentoProps) {
  const t = DICTIONARY[lang].projects;

  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter((c): c is string => Boolean(c))),
  );

  const filtered = projects.filter((p) => {
    const matchCategory =
      selectedCategory === "ALL" ||
      (p.category ?? "").toLowerCase() === selectedCategory.toLowerCase();
    const matchSkill =
      !activeSkill ||
      (p.skills ?? []).some(
        (s) => s.name.toLowerCase() === activeSkill.toLowerCase(),
      );
    return matchCategory && matchSkill;
  });

  const statusText = lang === "id" ? "Selesai" : "Shipped";

  return (
    <section
      id="projects"
      className="scroll-mt-20 pt-4 pb-12 lg:pt-4 lg:pb-14 lg:min-h-[calc(100vh-5rem)] space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-0.5 max-w-2xl">
          <span className="font-mono-data text-xs uppercase tracking-widest text-(--accent)">
            {t.eyebrow}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-(--text-secondary)">
            {t.subtitle}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", ...categories].map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                whileTap={MOTION_PRESS}
                onClick={() => onSelectCategory(cat)}
                className={`relative px-3 py-1.5 rounded-[13px] text-xs font-mono-data cursor-pointer transition-colors ${
                  isActive
                    ? "neu-card-inset text-(--accent) font-semibold"
                    : "neu-button text-(--text-secondary)"
                }`}
              >
                {cat === "ALL" ? t.allCategories : cat}
              </motion.button>
            );
          })}
        </div>
      </div>

      {activeSkill && (
        <div className="flex items-center gap-2">
          <span className="neu-card-inset px-3.5 py-1.5 text-xs font-mono-data inline-flex items-center gap-2 text-(--accent)">
            Skill: {activeSkill}
            <button
              type="button"
              onClick={onClearSkill}
              aria-label={t.clearSkill}
              className="hover:opacity-75 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        </div>
      )}

      {/* Structured 3-Column Showcase Grid (Adopted Reference Card Anatomy + Neumorphism) */}
      <motion.div
        layout
        transition={MOTION_SPRING.tactile}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => {
            const title = pickLocalized(lang, project.title_id, project.title_en);
            const summary = pickLocalized(
              lang,
              project.summary_id,
              project.summary_en,
            );
            const allSkills = project.skills ?? [];
            const visibleSkills = allSkills.slice(0, 4);
            const overflowCount = Math.max(0, allSkills.length - 4);

            const primaryUrl = project.demo_url || project.repo_url;
            const primaryLabel = project.demo_url
              ? lang === "id"
                ? "Lihat Demo"
                : "Live Demo"
              : lang === "id"
                ? "Lihat Repository"
                : "View Repository";

            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: MOTION_DURATION.base,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <NeumorphicCard
                  interactive
                  className="p-4 h-full flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    {/* Top Preview Window */}
                    <div
                      onClick={() => navigate(`/projects/${project.slug}`)}
                      className="relative aspect-2/1 w-full rounded-[14px] overflow-hidden border border-(--border-hairline) bg-(--bg-surface-subtle) cursor-pointer group"
                    >
                      {project.thumbnail_key ? (
                        <img
                          src={`/media/${project.thumbnail_key}`}
                          alt={title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full p-4 flex flex-col justify-between dot-grid-bg">
                          <div className="flex items-center justify-between">
                            <span className="font-mono-data text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-(--bg-surface) border border-(--border-hairline) text-(--text-muted)">
                              {project.category || "Case Study"}
                            </span>
                            <div className="flex gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-(--border-hairline)" />
                              <span className="w-2 h-2 rounded-full bg-(--border-hairline)" />
                              <span className="w-2 h-2 rounded-full bg-(--accent)/60" />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <p className="font-display text-sm font-bold leading-snug line-clamp-2 text-(--text-primary)">
                              {title}
                            </p>
                            <p className="font-mono-data text-[10px] text-(--accent) truncate">
                              /{project.slug}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Metadata Row: Status + Role Pill (left) | Category (right) */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="pill-emerald px-2 py-0.5 text-[11px] font-medium inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {statusText}
                        </span>
                        {(project.role_label || project.is_featured === 1) && (
                          <span className="pill-blue px-2 py-0.5 text-[11px] font-medium">
                            {project.role_label || t.featured}
                          </span>
                        )}
                      </div>

                      {project.category && (
                        <span className="font-mono-data text-[11px] text-(--text-muted)">
                          {project.category}
                        </span>
                      )}
                    </div>

                    {/* Title + Inline External Arrow & Clamped Summary */}
                    <div
                      onClick={() => navigate(`/projects/${project.slug}`)}
                      className="space-y-1.5 cursor-pointer group"
                    >
                      <h3 className="font-display text-base font-bold leading-snug text-(--text-primary) group-hover:text-(--accent) transition-colors inline-flex items-center gap-1.5">
                        <span className="line-clamp-1">{title}</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0 text-(--accent) opacity-85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </h3>
                      <p className="text-xs sm:text-[13px] text-(--text-secondary) leading-relaxed line-clamp-2">
                        {summary}
                      </p>
                    </div>
                  </div>

                  {/* Divider + Tech Chips + Footer Action */}
                  <div className="space-y-2.5 pt-2.5 border-t border-(--border-hairline)">
                    {visibleSkills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {visibleSkills.map((s) => (
                          <span
                            key={s.id}
                            className="tech-chip px-2 py-0.5 font-mono-data text-[10px] leading-tight"
                          >
                            {s.name}
                          </span>
                        ))}
                        {overflowCount > 0 && (
                          <span className="font-mono-data text-[10px] text-(--text-muted) pl-0.5">
                            +{overflowCount}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      {primaryUrl ? (
                        <a
                          href={primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-(--accent) hover:underline inline-flex items-center gap-1.5"
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>{primaryLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.slug}`)}
                          className="text-xs font-medium text-(--accent) hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{t.readCaseStudy}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {primaryUrl && (
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.slug}`)}
                          className="font-mono-data text-[11px] text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer"
                        >
                          {t.readCaseStudy}
                        </button>
                      )}
                    </div>
                  </div>
                </NeumorphicCard>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <NeumorphicCard inset className="p-8 text-center text-sm text-(--text-muted)">
          {t.empty}
        </NeumorphicCard>
      )}
    </section>
  );
}
