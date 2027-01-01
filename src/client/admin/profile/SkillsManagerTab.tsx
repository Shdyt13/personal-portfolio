import { useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import type { Skill } from "../../../shared/types";
import { adminApi } from "../../lib/api";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

interface SkillsManagerTabProps {
  skills: Skill[];
  onSkillsChanged: (next: Skill[]) => void;
}

const DEFAULT_CATEGORIES = [
  "Web & PWA",
  "Backend & Cloud",
  "AI / Machine Learning & OCR",
  "Tools & DevOps",
];

export function SkillsManagerTab({
  skills,
  onSkillsChanged,
}: SkillsManagerTabProps) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [level, setLevel] = useState<Skill["level"]>("working");
  const [sortOrder, setSortOrder] = useState(skills.length + 1);
  const [addStatus, setAddStatus] = useState<MorphStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const unique = new Set<string>(DEFAULT_CATEGORIES);
    for (const s of skills) unique.add(s.category);
    return Array.from(unique);
  }, [skills]);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...skills]
      .filter((s) => {
        if (filterCategory !== "ALL" && s.category !== filterCategory) {
          return false;
        }
        if (q && !s.name.toLowerCase().includes(q) && !s.category.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  }, [skills, filterCategory, searchQuery]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAddStatus("loading");
    setError(null);
    try {
      const res = await adminApi.createSkill({
        name: name.trim(),
        category,
        level,
        icon_slug: null,
        sort_order: sortOrder,
        is_visible: 1,
      });
      onSkillsChanged([...skills, res.skill]);
      setName("");
      setSortOrder((n) => n + 1);
      setAddStatus("success");
      toast.success("Skill ditambahkan", `"${res.skill.name}" berhasil ditambahkan.`);
      setTimeout(() => setAddStatus("idle"), 1500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menambah skill";
      setError(msg);
      setAddStatus("error");
      toast.error("Gagal menambah skill", msg);
      setTimeout(() => setAddStatus("idle"), 2000);
    }
  };

  const toggleVisibility = async (skill: Skill) => {
    try {
      const nextVis: 0 | 1 = skill.is_visible ? 0 : 1;
      const res = await adminApi.updateSkill(skill.id, {
        name: skill.name,
        category: skill.category,
        level: skill.level,
        icon_slug: skill.icon_slug,
        sort_order: skill.sort_order,
        is_visible: nextVis,
      });
      onSkillsChanged(skills.map((s) => (s.id === skill.id ? res.skill : s)));
      toast.info(
        nextVis ? "Skill ditampilkan" : "Skill disembunyikan",
        skill.name,
      );
    } catch (err) {
      toast.error(
        "Gagal mengubah visibilitas",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  const updateLevel = async (skill: Skill, nextLevel: Skill["level"]) => {
    try {
      const res = await adminApi.updateSkill(skill.id, {
        name: skill.name,
        category: skill.category,
        level: nextLevel,
        icon_slug: skill.icon_slug,
        sort_order: skill.sort_order,
        is_visible: skill.is_visible ? 1 : 0,
      });
      onSkillsChanged(skills.map((s) => (s.id === skill.id ? res.skill : s)));
      toast.success("Level diperbarui", `${skill.name} → ${nextLevel}`);
    } catch (err) {
      toast.error(
        "Gagal memperbarui level",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  const handleDelete = async (skill: Skill) => {
    if (!window.confirm(`Hapus skill "${skill.name}"?`)) return;
    try {
      await adminApi.deleteSkill(skill.id);
      onSkillsChanged(skills.filter((s) => s.id !== skill.id));
      toast.success("Skill dihapus", skill.name);
    } catch (err) {
      toast.error(
        "Gagal menghapus skill",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <NeumorphicCard className="p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold">Tambah Skill Baru</h2>
          <p className="text-xs text-(--text-muted)">
            Gunakan label objektif Core / Working / Exploring (tanpa progress bar persentase).
          </p>
        </div>

        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.4fr_1fr_90px_auto] gap-3 items-end"
        >
          <label className="space-y-1 block">
            <span className="text-xs text-(--text-secondary)">Nama Skill</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="mis. Rust, Next.js, PyTorch"
              className="neu-input"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs text-(--text-secondary)">Kategori</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="neu-input cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="text-xs text-(--text-secondary)">Level</span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as Skill["level"])}
              className="neu-input cursor-pointer"
            >
              <option value="core">Core</option>
              <option value="working">Working</option>
              <option value="exploring">Exploring</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="text-xs text-(--text-secondary)">Urutan</span>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="neu-input font-mono-data"
            />
          </label>

          <MorphButton
            type="submit"
            status={addStatus}
            idleLabel="Tambah"
            loadingLabel="..."
            successLabel="Ditambah"
            icon={<Plus className="w-4 h-4" />}
          />
        </form>

        {error && <p className="text-xs text-(--status-closed)">{error}</p>}
      </NeumorphicCard>

      {/* Structured Table View */}
      <NeumorphicCard className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold">
              Daftar Skill ({filteredSkills.length})
            </h3>
            <p className="text-xs text-(--text-muted)">
              Kelola level, visibilitas, dan penghapusan skill langsung dari tabel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="neu-input flex items-center gap-2 py-1.5 px-3 w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-(--text-muted) shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari skill..."
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-xs text-(--text-primary) placeholder:text-(--text-muted)"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="neu-input py-1.5 px-3 text-xs w-full sm:w-auto cursor-pointer"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse min-w-150">
            <thead>
              <tr className="border-b border-(--border-hairline) text-[11px] font-mono-data uppercase tracking-wider text-(--text-muted)">
                <th className="py-2.5 px-3 w-14">No</th>
                <th className="py-2.5 px-3">Nama Skill</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3 w-36">Level</th>
                <th className="py-2.5 px-3 w-28">Status</th>
                <th className="py-2.5 px-3 w-28 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-hairline) text-sm">
              {filteredSkills.map((skill) => (
                <tr
                  key={skill.id}
                  className={`transition-colors hover:bg-(--bg-surface-subtle)/50 ${
                    skill.is_visible ? "" : "opacity-55"
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono-data text-xs text-(--text-muted)">
                    #{skill.sort_order}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-(--text-primary)">
                    {skill.name}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-(--text-secondary)">
                    {skill.category}
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={skill.level}
                      onChange={(e) =>
                        updateLevel(skill, e.target.value as Skill["level"])
                      }
                      aria-label={`Level ${skill.name}`}
                      className="neu-button px-2.5 py-1 text-xs font-mono-data cursor-pointer"
                    >
                      <option value="core">Core</option>
                      <option value="working">Working</option>
                      <option value="exploring">Exploring</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono-data text-[10px] font-semibold uppercase border ${
                        skill.is_visible
                          ? "bg-emerald-600/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-600/25"
                          : "bg-slate-600/10 text-slate-600 dark:text-slate-400 border-slate-600/20"
                      }`}
                    >
                      {skill.is_visible ? "Tampil" : "Sembunyi"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => toggleVisibility(skill)}
                        title={skill.is_visible ? "Sembunyikan" : "Tampilkan"}
                        className="neu-button p-1.5 cursor-pointer"
                      >
                        {skill.is_visible ? (
                          <Eye className="w-3.5 h-3.5 text-(--accent)" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-(--text-muted)" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(skill)}
                        title="Hapus skill"
                        className="neu-button p-1.5 text-(--status-closed) cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSkills.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-(--text-muted)"
                  >
                    Tidak ada skill yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </NeumorphicCard>
    </div>
  );
}
