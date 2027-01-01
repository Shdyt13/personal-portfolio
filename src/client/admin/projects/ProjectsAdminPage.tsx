import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  Edit3,
  Globe,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Project, Skill } from "../../../shared/types";
import { adminApi, ApiValidationError, type ProjectPayload } from "../../lib/api";
import { compressImagePreservingAlpha } from "../../lib/imageCompression";
import { navigate, usePathname } from "../../lib/router";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

const ROLE_OPTIONS = ["Proyek Mandiri", "Magang", "Riset", "Open Source"];
const CATEGORY_OPTIONS = ["Web App", "AI & ML", "OCR", "System"];

const EMPTY_FORM: ProjectPayload = {
  slug: "",
  title_id: "",
  title_en: "",
  role_label: "Proyek Mandiri",
  category: "Web App",
  summary_id: "",
  summary_en: "",
  content_md_id: null,
  content_md_en: null,
  thumbnail_key: null,
  gallery_keys: [],
  demo_url: "",
  repo_url: "",
  is_featured: 0,
  featured_order: 0,
  status: "published",
  skill_ids: [],
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseProjectRoute(pathname: string):
  | { view: "list" }
  | { view: "create" }
  | { view: "edit"; id: number } {
  if (pathname === "/admin/projects/new") {
    return { view: "create" };
  }
  const match = pathname.match(/^\/admin\/projects\/(\d+)\/edit\/?$/);
  if (match) {
    return { view: "edit", id: Number(match[1]) };
  }
  return { view: "list" };
}

export function ProjectsAdminPage() {
  const pathname = usePathname();
  const route = parseProjectRoute(pathname);
  const toast = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState<ProjectPayload>(EMPTY_FORM);
  const [saveStatus, setSaveStatus] = useState<MorphStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  useEffect(() => {
    Promise.all([adminApi.listProjects(), adminApi.listSkills()])
      .then(([pr, sk]) => {
        setProjects(pr.projects);
        setSkills(sk.skills);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat proyek"),
      )
      .finally(() => setLoading(false));
  }, []);

  // Sync form state whenever route changes between create / edit
  useEffect(() => {
    setError(null);
    if (route.view === "create") {
      setForm(EMPTY_FORM);
    } else if (route.view === "edit") {
      const target = projects.find((p) => p.id === route.id);
      if (target) {
        setForm({
          slug: target.slug,
          title_id: target.title_id,
          title_en: target.title_en ?? "",
          role_label: target.role_label ?? "Proyek Mandiri",
          category: target.category ?? "Web App",
          summary_id: target.summary_id,
          summary_en: target.summary_en ?? "",
          content_md_id: target.content_md_id ?? null,
          content_md_en: target.content_md_en ?? null,
          thumbnail_key: target.thumbnail_key,
          gallery_keys: target.gallery_keys ?? [],
          demo_url: target.demo_url ?? "",
          repo_url: target.repo_url ?? "",
          is_featured: target.is_featured ? 1 : 0,
          featured_order: target.featured_order,
          status: target.status,
          skill_ids: (target.skills ?? []).map((s) => s.id),
        });
      }
    }
  }, [pathname, projects]);

  const toggleSkill = (skillId: number) => {
    setForm((prev) => ({
      ...prev,
      skill_ids: prev.skill_ids.includes(skillId)
        ? prev.skill_ids.filter((id) => id !== skillId)
        : [...prev.skill_ids, skillId],
    }));
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: "thumbnail" | "gallery",
  ) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploadingMedia(true);
    try {
      const compressed = await compressImagePreservingAlpha(rawFile, {
        maxDimension: 1600,
        quality: 0.88,
      });
      const res = await adminApi.uploadMedia(compressed, "projects");
      if (target === "thumbnail") {
        setForm((prev) => ({ ...prev, thumbnail_key: res.key }));
        toast.success("Thumbnail diunggah", "Gambar thumbnail tersimpan di R2.");
      } else {
        setForm((prev) => ({
          ...prev,
          gallery_keys: [...prev.gallery_keys, res.key],
        }));
        toast.success("Gambar galeri ditambahkan");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal unggah gambar";
      setError(msg);
      toast.error("Gagal mengunggah gambar", msg);
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveStatus("loading");
    setError(null);

    const payload: ProjectPayload = {
      ...form,
      slug: form.slug || slugify(form.title_id),
      title_en: null,
      summary_en: null,
      content_md_id: form.content_md_id || null,
      content_md_en: form.content_md_en || null,
      demo_url: form.demo_url || null,
      repo_url: form.repo_url || null,
    };

    try {
      if (route.view === "edit") {
        const res = await adminApi.updateProject(route.id, payload);
        setProjects((prev) =>
          prev.map((p) => (p.id === route.id ? res.project : p)),
        );
        toast.success("Proyek diperbarui", `"${res.project.title_id}" disimpan.`);
      } else {
        const res = await adminApi.createProject(payload);
        setProjects((prev) => [res.project, ...prev]);
        toast.success("Proyek dibuat", `"${res.project.title_id}" ditambahkan.`);
      }
      setSaveStatus("success");
      setTimeout(() => {
        setSaveStatus("idle");
        navigate("/admin/projects");
      }, 650);
    } catch (err) {
      let msg = err instanceof Error ? err.message : "Gagal menyimpan proyek";
      if (err instanceof ApiValidationError && err.fieldErrors) {
        const detailList = Object.entries(err.fieldErrors)
          .filter(([, errs]) => errs && errs.length > 0)
          .map(([field, errs]) => `${field}: ${errs!.join(", ")}`);
        if (detailList.length > 0) {
          msg = `${msg} (${detailList.join(" | ")})`;
        }
      }
      setError(msg);
      setSaveStatus("error");
      toast.error("Gagal menyimpan proyek", msg);
      setTimeout(() => setSaveStatus("idle"), 2200);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Proyek dihapus");
    } catch (err) {
      toast.error(
        "Gagal menghapus proyek",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  // --- HALAMAN DAFTAR PROYEK ---
  if (route.view === "list") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
              /admin/projects
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Daftar Proyek ({projects.length})
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/projects/new")}
            className="neu-button px-4 py-2.5 text-xs font-semibold text-(--accent) inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Proyek
          </button>
        </div>

        {loading ? (
          <NeumorphicCard className="p-6 text-xs font-mono-data text-(--text-muted)">
            Memuat daftar proyek...
          </NeumorphicCard>
        ) : projects.length === 0 ? (
          <NeumorphicCard inset className="p-10 text-center space-y-3">
            <p className="text-sm text-(--text-muted)">
              Belum ada proyek tersimpan.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/projects/new")}
              className="neu-button px-4 py-2 text-xs font-semibold text-(--accent) inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Proyek Pertama
            </button>
          </NeumorphicCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => (
              <NeumorphicCard
                key={p.id}
                className="p-5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="pill-emerald px-2 py-0.5 text-[10px] font-mono-data uppercase">
                      {p.status}
                    </span>
                    {p.category && (
                      <span className="pill-blue px-2 py-0.5 text-[10px] font-medium">
                        {p.category}
                      </span>
                    )}
                    {p.is_featured === 1 && (
                      <Star className="w-3.5 h-3.5 text-(--accent) fill-current shrink-0" />
                    )}
                  </div>
                  <h2 className="font-display text-base font-bold truncate">
                    {p.title_id}
                  </h2>
                  <p className="text-xs text-(--text-secondary) line-clamp-2">
                    {p.summary_id}
                  </p>
                  <p className="font-mono-data text-[10px] text-(--text-muted)">
                    /{p.slug}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/projects/${p.id}/edit`)}
                    className="neu-button p-2 text-(--accent) cursor-pointer"
                    title="Edit proyek"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="neu-button p-2 text-(--status-closed) cursor-pointer"
                    title="Hapus proyek"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </NeumorphicCard>
            ))}
          </div>
        )}
      </div>
    );
  }

  // --- HALAMAN TAMBAH / EDIT PROYEK ---
  const isEdit = route.view === "edit";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate("/admin/projects")}
            className="text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Proyek
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {isEdit ? `Edit Proyek #${route.id}` : "Tambah Proyek Baru"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <NeumorphicCard className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Informasi Proyek
            </h2>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  status: e.target.value as Project["status"],
                }))
              }
              className="neu-input w-auto! font-mono-data text-xs cursor-pointer"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                Judul Proyek (ID atau EN — terjemahan otomatis)
              </span>
              <input
                type="text"
                required
                autoFocus
                value={form.title_id}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title_id: val,
                    slug: isEdit ? prev.slug : slugify(val),
                  }));
                }}
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">Slug URL</span>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                }
                className="neu-input font-mono-data"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 block">
                <span className="text-xs text-(--text-secondary)">Peran</span>
                <select
                  value={form.role_label ?? "Proyek Mandiri"}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role_label: e.target.value }))
                  }
                  className="neu-input cursor-pointer"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs text-(--text-secondary)">Kategori</span>
                <select
                  value={form.category ?? "Web App"}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="neu-input cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="space-y-1.5 block md:col-span-2">
              <span className="text-xs text-(--text-secondary)">
                Ringkasan Singkat (ID atau EN — terjemahan otomatis)
              </span>
              <textarea
                rows={3}
                required
                value={form.summary_id}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, summary_id: e.target.value }))
                }
                className="neu-input resize-y"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">URL Demo</span>
              <input
                type="url"
                value={form.demo_url ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, demo_url: e.target.value }))
                }
                placeholder="https://..."
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                URL Repo GitHub
              </span>
              <input
                type="url"
                value={form.repo_url ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, repo_url: e.target.value }))
                }
                placeholder="https://github.com/..."
                className="neu-input"
              />
            </label>
          </div>

          {/* Skill Chips */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-(--text-secondary) block">
              Relasi Skill / Tech Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => {
                const selected = form.skill_ids.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono-data cursor-pointer transition-all ${
                      selected
                        ? "neu-card-inset text-(--accent) font-semibold"
                        : "neu-button text-(--text-secondary)"
                    }`}
                  >
                    {selected ? "✓ " : "+ "}
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thumbnail & Galeri R2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2">
              <span className="text-xs font-medium text-(--text-secondary) block">
                Thumbnail Proyek (R2)
              </span>
              <div className="neu-card-inset p-3 flex items-center justify-between gap-3">
                {form.thumbnail_key ? (
                  <img
                    src={`/media/${form.thumbnail_key}`}
                    alt="Thumbnail"
                    className="h-14 w-20 object-cover rounded-[10px]"
                  />
                ) : (
                  <span className="text-xs text-(--text-muted)">
                    Belum ada thumbnail
                  </span>
                )}
                <label className="neu-button px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-(--accent)" />
                  <span>{uploadingMedia ? "..." : "Unggah"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingMedia}
                    onChange={(e) => handleImageUpload(e, "thumbnail")}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-(--text-secondary)">
                  Galeri Proyek ({form.gallery_keys.length})
                </span>
                <label className="text-xs text-(--accent) font-medium cursor-pointer hover:underline">
                  + Tambah Gambar
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingMedia}
                    onChange={(e) => handleImageUpload(e, "gallery")}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="neu-card-inset p-3 flex flex-wrap gap-2 min-h-19 items-center">
                {form.gallery_keys.map((key) => (
                  <div key={key} className="relative group">
                    <img
                      src={`/media/${key}`}
                      alt="Galeri"
                      className="h-12 w-16 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          gallery_keys: prev.gallery_keys.filter(
                            (k) => k !== key,
                          ),
                        }))
                      }
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black/80 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {form.gallery_keys.length === 0 && (
                  <span className="text-xs text-(--text-muted)">
                    Belum ada gambar galeri
                  </span>
                )}
              </div>
            </div>
          </div>
        </NeumorphicCard>

        {/* Pratinjau SEO */}
        <NeumorphicCard inset className="p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono-data text-(--text-muted)">
            <Globe className="w-3.5 h-3.5 text-(--accent)" />
            <span>Pratinjau SEO · /projects/{form.slug || "slug-proyek"}</span>
          </div>
          <p className="font-display text-base font-semibold text-(--accent)">
            {form.title_id || "Judul Proyek"}
          </p>
          <p className="text-xs text-(--text-secondary) max-w-2xl">
            {form.summary_id ||
              "Ringkasan proyek akan tampil di halaman detail, kartu, dan Open Graph."}
          </p>
        </NeumorphicCard>

        {error && <p className="text-sm text-(--status-closed)">{error}</p>}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/projects")}
            className="neu-button px-4 py-2.5 text-sm font-medium text-(--text-secondary) cursor-pointer"
          >
            Batal
          </button>
          <MorphButton
            type="submit"
            status={saveStatus}
            idleLabel={isEdit ? "Perbarui Proyek" : "Simpan Proyek Baru"}
            icon={<Save className="w-4 h-4" />}
          />
        </div>
      </form>
    </div>
  );
}
