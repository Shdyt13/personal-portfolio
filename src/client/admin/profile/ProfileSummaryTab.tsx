import { useState, type FormEvent } from "react";
import { FileText, Languages, Plus, Save, Trash2, ExternalLink } from "lucide-react";
import type { ProfileSettings, SocialLink } from "../../../shared/types";
import { adminApi, type ProfilePayload } from "../../lib/api";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

interface ProfileSummaryTabProps {
  profile: ProfileSettings;
  onProfileUpdated: (next: ProfileSettings) => void;
}

export function ProfileSummaryTab({
  profile,
  onProfileUpdated,
}: ProfileSummaryTabProps) {
  const toast = useToast();
  const [fullName, setFullName] = useState(profile.full_name);
  const [headline, setHeadline] = useState(profile.headline_id);
  const [summaryShort, setSummaryShort] = useState(profile.summary_short_id);
  const [summaryLong, setSummaryLong] = useState(profile.summary_long_id ?? "");
  const [availability, setAvailability] = useState(profile.availability_status);
  const [location, setLocation] = useState(profile.location ?? "");
  const [cvUrl, setCvUrl] = useState(profile.cv_url ?? "");
  const [contactEmail, setContactEmail] = useState(profile.contact_email ?? "");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(profile.social_links);

  const [saveStatus, setSaveStatus] = useState<MorphStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveStatus("loading");
    setSaveError(null);

    const payload: ProfilePayload = {
      full_name: fullName,
      headline_id: headline,
      headline_en: null,
      summary_short_id: summaryShort,
      summary_short_en: null,
      summary_long_id: summaryLong || null,
      summary_long_en: null,
      availability_status: availability,
      location: location || null,
      avatar_alt: profile.avatar_alt,
      avatar_scale: profile.avatar_scale,
      avatar_offset_y: profile.avatar_offset_y,
      avatar_backdrop_mode: profile.avatar_backdrop_mode,
      avatar_mask_bottom: profile.avatar_mask_bottom ? 1 : 0,
      cv_url: cvUrl.trim() || null,
      contact_email: contactEmail,
      social_links: socialLinks.filter((s) => s.label.trim() && s.url.trim()),
    };

    try {
      const res = await adminApi.updateProfile(payload);
      onProfileUpdated(res.profile);
      setHeadline(res.profile.headline_id);
      setSummaryShort(res.profile.summary_short_id);
      setSummaryLong(res.profile.summary_long_id ?? "");
      setSaveStatus("success");
      toast.success(
        "Profil tersimpan",
        "Perubahan Profil & terjemahan otomatis ID ↔ EN berhasil diperbarui.",
      );
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan profil";
      setSaveError(msg);
      setSaveStatus("error");
      toast.error("Gagal menyimpan profil", msg);
      setTimeout(() => setSaveStatus("idle"), 2500);
    }
  };

  const updateSocial = (idx: number, field: keyof SocialLink, value: string) => {
    setSocialLinks((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Identitas & Bilingual Bio */}
        <NeumorphicCard className="lg:col-span-2 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Identitas &amp; Narasi Personal
              </h2>
              <p className="text-xs text-(--text-muted)">
                Tulis dalam Bahasa Indonesia atau Inggris — sistem otomatis menerjemahkan ke bahasa lainnya.
              </p>
            </div>

            <span className="neu-inset px-3 py-1.5 rounded-full text-[11px] font-mono-data text-(--accent) inline-flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" />
              Auto-Translate ID ↔ EN
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Nama Lengkap
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Lokasi
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Jakarta, Indonesia"
                className="neu-input"
              />
            </label>
          </div>

          <div className="space-y-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Headline / Peran
              </span>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Contoh: Software Engineer — Edge Systems & Applied AI"
                className="neu-input"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Ringkasan Singkat Hero
              </span>
              <textarea
                rows={2}
                required
                value={summaryShort}
                onChange={(e) => setSummaryShort(e.target.value)}
                className="neu-input resize-y"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Bio Lengkap (About Me)
              </span>
              <textarea
                rows={4}
                value={summaryLong}
                onChange={(e) => setSummaryLong(e.target.value)}
                className="neu-input resize-y"
              />
            </label>
          </div>
        </NeumorphicCard>

        {/* Status, Email & CV */}
        <div className="space-y-6">
          <NeumorphicCard className="p-6 space-y-4">
            <h3 className="font-display text-base font-semibold">
              Ketersediaan &amp; Kontak
            </h3>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Status Ketersediaan
              </span>
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(
                    e.target.value as ProfileSettings["availability_status"],
                  )
                }
                className="neu-input cursor-pointer"
              >
                <option value="open">Open to Work</option>
                <option value="limited">Limited Availability</option>
                <option value="closed">Closed</option>
                <option value="hidden">Tidak Ditampilkan (Sembunyikan)</option>
              </select>
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                Email Tujuan Formulir Kontak
              </span>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="neu-input"
              />
              <span className="text-[11px] text-(--text-muted) block">
                Tidak dibocorkan ke API publik; hanya dipakai Worker untuk mengirim email.
              </span>
            </label>
          </NeumorphicCard>

          <NeumorphicCard className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">
                Link CV (Google Drive)
              </h3>
              <FileText className="w-4 h-4 text-(--accent)" />
            </div>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-(--text-secondary)">
                URL Google Drive CV
              </span>
              <input
                type="url"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view"
                className="neu-input"
              />
              <span className="text-[11px] text-(--text-muted) block">
                Tombol &ldquo;Lihat CV&rdquo; di bagian About Me akan mengarah langsung ke link ini.
              </span>
            </label>

            {cvUrl.trim() && (
              <a
                href={cvUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="neu-button w-full py-2 px-3 text-xs font-medium text-(--accent) inline-flex items-center justify-center gap-1.5"
              >
                Buka Link CV <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </NeumorphicCard>
        </div>
      </div>

      {/* Tautan Sosial */}
      <NeumorphicCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold">
              Tautan Sosial &amp; Akademik
            </h3>
            <p className="text-xs text-(--text-muted)">
              GitHub, LinkedIn, Google Scholar, X, dll.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSocialLinks((prev) => [...prev, { label: "", url: "" }])
            }
            className="neu-button px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Tautan
          </button>
        </div>

        <div className="space-y-3">
          {socialLinks.map((link, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-3 items-center"
            >
              <input
                type="text"
                placeholder="Label (mis. GitHub)"
                value={link.label}
                onChange={(e) => updateSocial(idx, "label", e.target.value)}
                className="neu-input"
              />
              <input
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => updateSocial(idx, "url", e.target.value)}
                className="neu-input"
              />
              <button
                type="button"
                onClick={() =>
                  setSocialLinks((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Hapus tautan"
                className="neu-button p-2.5 text-(--status-closed) cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </NeumorphicCard>

      {saveError && (
        <p className="text-sm text-(--status-closed)">{saveError}</p>
      )}

      <div className="flex justify-end">
        <MorphButton
          type="submit"
          status={saveStatus}
          idleLabel="Simpan Ringkasan Profil"
          icon={<Save className="w-4 h-4" />}
        />
      </div>
    </form>
  );
}
