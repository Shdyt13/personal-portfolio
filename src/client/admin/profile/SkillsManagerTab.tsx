import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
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

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteSkill(id);
      onSkillsChanged(skills.filter((s) => s.id !== id));
      toast.success("Skill dihapus");
    } catch (err) {
      toast.error(
        "Gagal menghapus skill",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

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
              {DEFAULT_CATEGORIES.map((cat) => (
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(grouped).map(([cat, list]) => (
          <NeumorphicCard key={cat} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold">{cat}</h3>
              <span className="font-mono-data text-[11px] text-(--text-muted)">
                {list.length} item
              </span>
            </div>

            <div className="space-y-2.5">
              {list.map((skill) => (
                <div
                  key={skill.id}
                  className={`neu-card-inset px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    skill.is_visible ? "" : "opacity-55"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{skill.name}</p>
                    <p className="font-mono-data text-[10px] text-(--text-muted)">
                      #{skill.sort_order}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={skill.level}
                      onChange={(e) =>
                        updateLevel(skill, e.target.value as Skill["level"])
                      }
                      className="neu-button px-2 py-1 text-[11px] font-mono-data cursor-pointer"
                    >
                      <option value="core">Core</option>
                      <option value="working">Working</option>
                      <option value="exploring">Exploring</option>
                    </select>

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
                      onClick={() => handleDelete(skill.id)}
                      title="Hapus skill"
                      className="neu-button p-1.5 text-(--status-closed) cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </NeumorphicCard>
        ))}
      </div>
    </div>
  );
}
