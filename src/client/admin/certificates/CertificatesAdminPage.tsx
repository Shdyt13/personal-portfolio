import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Award,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { Certification } from "../../../shared/types";
import { adminApi, type CertificationPayload } from "../../lib/api";
import { navigate, usePathname } from "../../lib/router";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

const EMPTY_CERT: CertificationPayload = {
  title: "",
  issuer: "",
  issued_date: "",
  credential_id: "",
  credential_url: "",
  sort_order: 1,
  is_visible: 1,
};

function parseCertRoute(pathname: string):
  | { view: "list" }
  | { view: "create" }
  | { view: "edit"; id: number } {
  if (pathname === "/admin/certificates/new") {
    return { view: "create" };
  }
  const match = pathname.match(/^\/admin\/certificates\/(\d+)\/edit\/?$/);
  if (match) {
    return { view: "edit", id: Number(match[1]) };
  }
  return { view: "list" };
}

export function CertificatesAdminPage() {
  const pathname = usePathname();
  const route = parseCertRoute(pathname);
  const toast = useToast();

  const [items, setItems] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CertificationPayload>(EMPTY_CERT);
  const [status, setStatus] = useState<MorphStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listCertifications()
      .then((res) => setItems(res.certifications))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat sertifikat"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setError(null);
    if (route.view === "create") {
      setForm({ ...EMPTY_CERT, sort_order: items.length + 1 });
    } else if (route.view === "edit") {
      const target = items.find((c) => c.id === route.id);
      if (target) {
        setForm({
          title: target.title,
          issuer: target.issuer,
          issued_date: target.issued_date,
          credential_id: target.credential_id ?? "",
          credential_url: target.credential_url ?? "",
          sort_order: target.sort_order,
          is_visible: target.is_visible ? 1 : 0,
        });
      }
    }
  }, [pathname, items]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    const payload: CertificationPayload = {
      ...form,
      credential_id: form.credential_id?.trim() || null,
      credential_url: form.credential_url?.trim() || null,
    };

    try {
      if (route.view === "edit") {
        const res = await adminApi.updateCertification(route.id, payload);
        setItems((prev) =>
          prev.map((c) => (c.id === route.id ? res.certification : c)),
        );
        toast.success("Sertifikat diperbarui", res.certification.title);
      } else {
        const res = await adminApi.createCertification(payload);
        setItems((prev) => [...prev, res.certification]);
        toast.success("Sertifikat ditambahkan", res.certification.title);
      }
      setStatus("success");
      setTimeout(() => {
        setStatus("idle");
        navigate("/admin/certificates");
      }, 650);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan sertifikat";
      setError(msg);
      setStatus("error");
      toast.error("Gagal menyimpan sertifikat", msg);
      setTimeout(() => setStatus("idle"), 2200);
    }
  };

  const toggleVisibility = async (cert: Certification) => {
    try {
      const res = await adminApi.updateCertification(cert.id, {
        title: cert.title,
        issuer: cert.issuer,
        issued_date: cert.issued_date,
        credential_id: cert.credential_id,
        credential_url: cert.credential_url,
        sort_order: cert.sort_order,
        is_visible: cert.is_visible ? 0 : 1,
      });
      setItems((prev) =>
        prev.map((c) => (c.id === cert.id ? res.certification : c)),
      );
      toast.info(
        res.certification.is_visible
          ? "Sertifikat ditampilkan"
          : "Sertifikat disembunyikan",
        cert.title,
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
      await adminApi.deleteCertification(id);
      setItems((prev) => prev.filter((c) => c.id !== id));
      toast.success("Sertifikat dihapus");
    } catch (err) {
      toast.error(
        "Gagal menghapus sertifikat",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  // --- HALAMAN DAFTAR SERTIFIKAT ---
  if (route.view === "list") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
              /admin/certificates
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Daftar Sertifikat ({items.length})
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/certificates/new")}
            className="neu-button px-4 py-2.5 text-xs font-semibold text-(--accent) inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Sertifikat
          </button>
        </div>

        {loading ? (
          <NeumorphicCard className="p-6 text-xs font-mono-data text-(--text-muted)">
            Memuat daftar sertifikat...
          </NeumorphicCard>
        ) : items.length === 0 ? (
          <NeumorphicCard inset className="p-10 text-center space-y-3">
            <p className="text-sm text-(--text-muted)">
              Belum ada sertifikat tersimpan.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/certificates/new")}
              className="neu-button px-4 py-2 text-xs font-semibold text-(--accent) inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Sertifikat Pertama
            </button>
          </NeumorphicCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((cert) => (
              <NeumorphicCard
                key={cert.id}
                className={`p-5 flex items-start justify-between gap-3 ${
                  cert.is_visible ? "" : "opacity-55"
                }`}
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="pill-blue px-2 py-0.5 text-[10px] font-medium">
                      {cert.issuer}
                    </span>
                    <span className="font-mono-data text-[11px] text-(--text-muted)">
                      {cert.issued_date}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-bold">
                    {cert.title}
                  </h2>
                  {cert.credential_id && (
                    <p className="font-mono-data text-[10px] text-(--text-muted)">
                      ID: {cert.credential_id}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(cert)}
                    className="neu-button p-2 cursor-pointer"
                    title={cert.is_visible ? "Sembunyikan" : "Tampilkan"}
                  >
                    {cert.is_visible ? (
                      <Eye className="w-4 h-4 text-(--accent)" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-(--text-muted)" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/admin/certificates/${cert.id}/edit`)
                    }
                    className="neu-button p-2 text-(--accent) cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cert.id)}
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

  // --- HALAMAN TAMBAH / EDIT SERTIFIKAT ---
  const isEdit = route.view === "edit";

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => navigate("/admin/certificates")}
          className="text-xs font-medium text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Sertifikat
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <Award className="w-6 h-6 text-(--accent)" />
          {isEdit ? `Edit Sertifikat #${route.id}` : "Tambah Sertifikat Baru"}
        </h1>
      </div>

      <NeumorphicCard className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                Judul Sertifikat
              </span>
              <input
                type="text"
                required
                autoFocus
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Cloudflare Developer Platform Fundamentals"
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                Penerbit (Issuer)
              </span>
              <input
                type="text"
                required
                value={form.issuer}
                onChange={(e) =>
                  setForm((p) => ({ ...p, issuer: e.target.value }))
                }
                placeholder="Cloudflare / Dicoding / Google"
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                Tanggal Terbit
              </span>
              <input
                type="text"
                required
                value={form.issued_date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, issued_date: e.target.value }))
                }
                placeholder="2025-11"
                className="neu-input font-mono-data"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                ID Kredensial (Opsional)
              </span>
              <input
                type="text"
                value={form.credential_id ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, credential_id: e.target.value }))
                }
                placeholder="CF-DEV-2025"
                className="neu-input font-mono-data"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs text-(--text-secondary)">
                URL Kredensial / Bukti (Opsional)
              </span>
              <input
                type="url"
                value={form.credential_url ?? ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, credential_url: e.target.value }))
                }
                placeholder="https://..."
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
          </div>

          {error && <p className="text-xs text-(--status-closed)">{error}</p>}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/admin/certificates")}
              className="neu-button px-4 py-2.5 text-sm font-medium text-(--text-secondary) cursor-pointer"
            >
              Batal
            </button>
            <MorphButton
              type="submit"
              status={status}
              idleLabel={isEdit ? "Perbarui Sertifikat" : "Simpan Sertifikat"}
              icon={<Save className="w-4 h-4" />}
            />
          </div>
        </form>
      </NeumorphicCard>
    </div>
  );
}
