import { Star, ArrowRight } from "lucide-react";
import type { Project } from "../../../shared/types";
import { adminApi } from "../../lib/api";
import { navigate } from "../../lib/router";
import { NeumorphicCard } from "../../components/NeumorphicCard";

interface FeaturedProjectsTabProps {
  projects: Project[];
  onProjectsChanged: (next: Project[]) => void;
}

export function FeaturedProjectsTab({
  projects,
  onProjectsChanged,
}: FeaturedProjectsTabProps) {
  const updateProjectFeature = async (
    project: Project,
    isFeatured: 0 | 1,
    featuredOrder: number,
  ) => {
    const res = await adminApi.updateProject(project.id, {
      slug: project.slug,
      title_id: project.title_id,
      title_en: project.title_en,
      role_label: project.role_label,
      category: project.category,
      summary_id: project.summary_id,
      summary_en: project.summary_en,
      content_md_id: project.content_md_id,
      content_md_en: project.content_md_en,
      thumbnail_key: project.thumbnail_key,
      gallery_keys: project.gallery_keys,
      demo_url: project.demo_url,
      repo_url: project.repo_url,
      is_featured: isFeatured,
      featured_order: featuredOrder,
      status: project.status,
      skill_ids: (project.skills ?? []).map((s) => s.id),
    });

    onProjectsChanged(
      projects.map((p) => (p.id === project.id ? res.project : p)),
    );
  };

  return (
    <NeumorphicCard className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">
            Kurasi Proyek Unggulan Beranda
          </h2>
          <p className="text-xs text-(--text-muted)">
            Tandai proyek unggulan dan atur urutan tampilnya di Bento Grid beranda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/projects")}
          className="neu-button px-4 py-2 text-xs font-semibold text-(--accent) inline-flex items-center gap-1.5 cursor-pointer"
        >
          Kelola Semua Proyek <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-3">
        {projects.map((project) => (
          <div
            key={project.id}
            className="neu-card-inset p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-semibold truncate">
                  {project.title_id}
                </h3>
                <span className="font-mono-data text-[10px] uppercase px-2 py-0.5 rounded-full bg-(--bg-surface-subtle) text-(--text-muted)">
                  {project.status}
                </span>
              </div>
              <p className="text-xs text-(--text-secondary) truncate mt-0.5">
                /{project.slug} · {project.category || "Umum"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs text-(--text-muted)">
                <span>Urutan</span>
                <input
                  type="number"
                  min={0}
                  value={project.featured_order}
                  onChange={(e) =>
                    updateProjectFeature(
                      project,
                      project.is_featured ? 1 : 0,
                      Number(e.target.value),
                    )
                  }
                  className="neu-input w-16! py-1.5! font-mono-data text-center"
                />
              </label>

              <button
                type="button"
                onClick={() =>
                  updateProjectFeature(
                    project,
                    project.is_featured ? 0 : 1,
                    project.featured_order,
                  )
                }
                className={`neu-button px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  project.is_featured
                    ? "text-(--accent) font-semibold"
                    : "text-(--text-muted)"
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    project.is_featured ? "fill-current" : ""
                  }`}
                />
                {project.is_featured ? "Featured" : "Standar"}
              </button>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <p className="text-sm text-(--text-muted) text-center py-6">
            Belum ada proyek. Tambahkan proyek di menu Proyek.
          </p>
        )}
      </div>
    </NeumorphicCard>
  );
}
