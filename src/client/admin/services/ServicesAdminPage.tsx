import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Edit3,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { ServiceItem } from "../../../shared/types";
import { adminApi, type ServicePayload } from "../../lib/api";
import { navigate, usePathname } from "../../lib/router";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

const EMPTY_SERVICE: ServicePayload = {
  title_id: "",
  title_en: "",
  category: "Web & PWA",
  summary_id: "",
  summary_en: "",
  deliverables: [],
  sort_order: 1,
  is_visible: 1,
};

function parseServiceRoute(pathname: string):
  | { view: "list" }
  | { view: "create" }
  | { view: "edit"; id: number } {
  if (pathname === "/admin/services/new") {
    return { view: "create" };
  }
  const match = pathname.match(/^\/admin\/services\/(\d+)\/edit\/?$/);
  if (match) {
    return { view: "edit", id: Number(match[1]) };
  }
  return { view: "list" };
}

export function ServicesAdminPage() {
  const pathname = usePathname();
  const route = parseServiceRoute(pathname);
  const toast = useToast();

  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ServicePayload>(EMPTY_SERVICE);
  const [deliverablesText, setDeliverablesText] = useState("");
  const [status, setStatus] = useState<MorphStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listServices()
      .then((res) => setItems(res.services))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat services"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setError(null);
    if (route.view === "create") {
      setForm({ ...EMPTY_SERVICE, sort_order: items.length + 1 });
      setDeliverablesText("");
    } else if (route.view === "edit") {
      const target = items.find((s) => s.id === route.id);
      if (target) {
        setForm({
          title_id: target.title_id,
          title_en: target.title_en ?? "",
          category: target.category ?? "",
          summary_id: target.summary_id,
          summary_en: target.summary_en ?? "",
          deliverables: target.deliverables,
          sort_order: target.sort_order,
          is_visible: target.is_visible ? 1 : 0,
        });
        setDeliverablesText(target.deliverables.join(", "));
      }
    }
  }, [pathname, items]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    const parsedDeliverables = deliverablesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ServicePayload = {
      ...form,
      title_en: null,
      category: form.category?.trim() || null,
      summary_en: null,
      deliverables: parsedDeliverables,
    };

    try {
      if (route.view === "edit") {
        const res = await adminApi.updateService(route.id, payload);
        setItems((prev) =>
          prev.map((s) => (s.id === route.id ? res.service : s)),
        );
        toast.success("Service diperbarui", res.service.title_id);
      } else {
        const res = await adminApi.createService(payload);
        setItems((prev) => [...prev, res.service]);
        toast.success("Service ditambahkan", res.service.title_id);
      }
      setStatus("success");
      setTimeout(() => {
        setStatus("idle");
        navigate("/admin/services");
      }, 650);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan service";
      setError(msg);
      setStatus("error");
      toast.error("Gagal menyimpan service", msg);
      setTimeout(() => setStatus("idle"), 2200);
    }
  };

  const toggleVisibility = async (svc: ServiceItem) => {
    try {
      const res = await adminApi.updateService(svc.id, {
        title_id: svc.title_id,
        title_en: svc.title_en,
        category: svc.category,
        summary_id: svc.summary_id,
        summary_en: svc.summary_en,
        deliverables: svc.deliverables,
        sort_order: svc.sort_order,
        is_visible: svc.is_visible ? 0 : 1,
      });
      setItems((prev) => prev.map((s) => (s.id === svc.id ? res.service : s)));
      toast.info(
        res.service.is_visible
          ? "Service ditampilkan"
          : "Service disembunyikan",
        svc.title_id,
      );
    } catch (err) {
      toast.error(
        "Gagal mengubah visibilitas",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteService(id);
      setItems((prev) => prev.filter((s) => s.id !== id));
      toast.success("Service dihapus");
    } catch (err) {
      toast.error(
        "Gagal menghapus service",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  // --- HALAMAN DAFTAR SERVICES ---
  if (route.view === "list") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
              /admin/services
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Daftar Services ({items.length})
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/services/new")}
            className="neu-button px-4 py-2.5 text-xs font-semibold text-(--accent) inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Service
          </button>
        </div>

        {loading ? (
          <NeumorphicCard className="p-6 text-xs font-mono-data text-(--text-muted)">
            Memuat daftar services...
          </NeumorphicCard>
        ) : items.length === 0 ? (
          <NeumorphicCard inset className="p-10 text-center space-y-3">
            <p className="text-sm text-(--text-muted)">
              Belum ada layanan tersimpan.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/services/new")}
              className="neu-button px-4 py-2 text-xs font-semibold text-(--accent) inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Service Pertama
            </button>
          </NeumorphicCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((svc) => (
              <NeumorphicCard
                key={svc.id}
                className={`p-5 flex items-start justify-between gap-3 ${
                  svc.is_visible ? "" : "opacity-55"
                }`}
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="pill-emerald px-2 py-0.5 text-[10px] font-medium">
                      {svc.category || "Service"}
                    </span>
                    <span className="font-mono-data text-[10px] text-(--text-muted)">
                      #{svc.sort_order}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-bold">
                    {svc.title_id}
                  </h2>
                  <p className="text-xs text-(--text-secondary) line-clamp-2">
                    {svc.summary_id}
                  </p>
                  {svc.deliverables.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {svc.deliverables.map((d) => (
                        <span
                          key={d}
                          className="tech-chip px-2 py-0.5 font-mono-data text-[10px]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(svc)}
                    className="neu-button p-2 cursor-pointer"
                    title={svc.is_visible ? "Sembunyikan" : "Tampilkan"}
                  >
                    {svc.is_visible ? (
                      <Eye className="w-4 h-4 text-(--accent)" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-(--text-muted)" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/services/${svc.id}/edit`)}
                    className="neu-button p-2 text-(--accent) cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(svc.id)}
                    className="neu-button p-2 text-(--status-closed) cursor-pointer"
                    title="Hapus"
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

  // --- HALAMAN TAMBAH / EDIT SERVICE ---
  const isEdit = route.view === "edit";

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => navigate("/admin/services")}
          className="text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Services
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Layers className="w-6 h-6 text-(--accent)" />
          {isEdit ? `Edit Service #${route.id}` : "Tambah Service Baru"}
        </h1>
      </div>

      <NeumorphicCard className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 block md:col-span-2">
              <span className="text-xs text-(--text-secondary)">
                Nama Layanan (ID atau EN — terjemahan otomatis)
              </span>
              <input
                type="text"
                required
                autoFocus
                value={form.title_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title_id: e.target.value }))
                }
                placeholder="Contoh: Pengembangan Web App & PWA Modern"
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">Kategori</span>
              <input
                type="text"
                value={form.category ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
                placeholder="Web & PWA / Backend / AI"
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                Urutan Tampil
              </span>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) =>
                  setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))
                }
                className="neu-input font-mono-data"
              />
            </label>

            <label className="space-y-1.5 block md:col-span-2">
              <span className="text-xs text-(--text-secondary)">
                Deskripsi Layanan (ID atau EN — terjemahan otomatis)
              </span>
              <textarea
                rows={3}
                required
                value={form.summary_id}
                onChange={(e) =>
                  setForm((p) => ({ ...p, summary_id: e.target.value }))
                }
                className="neu-input resize-y"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs text-(--text-secondary)">
              Cakupan / Deliverables (pisahkan dengan koma)
            </span>
            <input
              type="text"
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              placeholder="UI/UX Responsif, REST API Cloudflare, Optimasi SEO"
              className="neu-input"
            />
          </label>

          {error && <p className="text-xs text-(--status-closed)">{error}</p>}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/admin/services")}
              className="neu-button px-4 py-2.5 text-sm font-medium text-(--text-secondary) cursor-pointer"
            >
              Batal
            </button>
            <MorphButton
              type="submit"
              status={status}
              idleLabel={isEdit ? "Perbarui Service" : "Simpan Service"}
              icon={<Save className="w-4 h-4" />}
            />
          </div>
        </form>
      </NeumorphicCard>
    </div>
  );
}
