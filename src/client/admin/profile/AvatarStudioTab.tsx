import { useState, type ChangeEvent } from "react";
import { Upload, Save, Sparkles } from "lucide-react";
import type { ProfileSettings } from "../../../shared/types";
import { adminApi } from "../../lib/api";
import { compressImagePreservingAlpha } from "../../lib/imageCompression";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { MorphButton, type MorphStatus } from "../../components/MorphButton";
import { useToast } from "../../components/ToastProvider";

interface AvatarStudioTabProps {
  profile: ProfileSettings;
  onProfileUpdated: (next: ProfileSettings) => void;
}

type PreviewBg = "checkerboard" | "light" | "dark";

export function AvatarStudioTab({
  profile,
  onProfileUpdated,
}: AvatarStudioTabProps) {
  const toast = useToast();
  const [scale, setScale] = useState(profile.avatar_scale);
  const [offsetY, setOffsetY] = useState(profile.avatar_offset_y);
  const [backdropMode, setBackdropMode] = useState(profile.avatar_backdrop_mode);
  const [maskBottom, setMaskBottom] = useState(profile.avatar_mask_bottom === 1);
  const [avatarAlt, setAvatarAlt] = useState(profile.avatar_alt ?? "");

  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<MorphStatus>("idle");

  const avatarSrc = profile.avatar_key ? `/media/${profile.avatar_key}` : null;

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploading(true);
    setUploadMsg("Mengompresi WebP (alpha channel terjaga)...");
    try {
      const compressed = await compressImagePreservingAlpha(rawFile, {
        maxDimension: 1200,
        quality: 0.9,
      });
      const res = await adminApi.uploadAvatar(compressed);
      onProfileUpdated({ ...profile, avatar_key: res.avatar_key });
      const okMsg = `Berhasil diunggah (${compressed.type}, ${(compressed.size / 1024).toFixed(1)} KB). File lama di R2 otomatis dihapus.`;
      setUploadMsg(okMsg);
      toast.success("Foto profil diperbarui", okMsg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Gagal mengunggah avatar";
      setUploadMsg(errMsg);
      toast.error("Gagal mengunggah avatar", errMsg);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveFraming = async () => {
    setSaveStatus("loading");
    try {
      const res = await adminApi.updateProfile({
        full_name: profile.full_name,
        headline_id: profile.headline_id,
        headline_en: profile.headline_en,
        summary_short_id: profile.summary_short_id,
        summary_short_en: profile.summary_short_en,
        summary_long_id: profile.summary_long_id,
        summary_long_en: profile.summary_long_en,
        availability_status: profile.availability_status,
        location: profile.location,
        avatar_alt: avatarAlt || null,
        avatar_scale: scale,
        avatar_offset_y: offsetY,
        avatar_backdrop_mode: backdropMode,
        avatar_mask_bottom: maskBottom ? 1 : 0,
        cv_url: profile.cv_url,
        contact_email: profile.contact_email ?? "hello@example.com",
        social_links: profile.social_links,
      });
      onProfileUpdated(res.profile);
      setSaveStatus("success");
      toast.success("Framing avatar tersimpan", "Pengaturan zoom, offset, dan mode latar aktif di halaman publik.");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      setSaveStatus("error");
      toast.error(
        "Gagal menyimpan framing",
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.",
      );
      setTimeout(() => setSaveStatus("idle"), 2500);
    }
  };

  const renderPreviewCard = (bg: PreviewBg, label: string) => {
    const surfaceStyle =
      bg === "checkerboard"
        ? "checkerboard-bg text-slate-900"
        : bg === "light"
          ? "bg-[#DFDFDA] text-[#0F172A]"
          : "bg-[#040914] text-[#F8FAFC]";

    const backdropClass =
      bg === "dark"
        ? "border border-slate-50/30 bg-[#0F1E38]"
        : bg === "light"
          ? "border border-slate-900/25 bg-[#F7F7F4]"
          : "border border-slate-900/25 bg-white/40";

    return (
      <div key={bg} className="space-y-2">
        <span className="font-mono-data text-[11px] uppercase tracking-wider text-(--text-muted) block">
          {label}
        </span>
        <div
          className={`relative h-64 rounded-[22px] p-4 overflow-hidden flex items-end justify-center border border-(--border-hairline) ${surfaceStyle}`}
        >
          {/* Layer z-0: Cut-Top Faded Pedestal for Editorial; Full Rounded Frame for other modes */}
          <div
            className={
              backdropMode === "editorial_text"
                ? `absolute inset-x-4 bottom-4 top-[50%] rounded-t-none rounded-b-[20px] border-t-0 z-0 overflow-hidden ${backdropClass}`
                : `absolute inset-x-4 bottom-4 top-[18%] rounded-[20px] z-0 overflow-hidden ${backdropClass}`
            }
            style={
              backdropMode === "editorial_text"
                ? {
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 34%, black 100%)",
                  }
                : undefined
            }
          >
            {backdropMode === "solid_soft" && (
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-b from-blue-500/18 via-transparent to-transparent pointer-events-none"
              />
            )}
          </div>

          {/* Layer z-5: Edge-to-Edge Poster Text aligned with frame width */}
          {backdropMode === "editorial_text" && (
            <div
              aria-hidden
              className="absolute inset-x-4 bottom-[49%] z-5 pointer-events-none select-none opacity-95"
            >
              <svg
                viewBox="0 0 340 166"
                className="w-full h-auto block overflow-visible"
                preserveAspectRatio="none"
              >
                <text
                  x="0"
                  y="76"
                  textLength="340"
                  lengthAdjust="spacingAndGlyphs"
                  fill="currentColor"
                  className="font-poster uppercase"
                  style={{ fontSize: "84px" }}
                >
                  SOFTWARE
                </text>
                <text
                  x="0"
                  y="158"
                  textLength="340"
                  lengthAdjust="spacingAndGlyphs"
                  fill="currentColor"
                  className="font-poster uppercase"
                  style={{ fontSize: "84px" }}
                >
                  DEVELOPER
                </text>
              </svg>
            </div>
          )}

          {/* Layer z-10: Cutout Image — ruang lega di atas agar rambut tidak terpotong, masuk rapi di bawah */}
          <div
            className="absolute inset-x-4.25 bottom-4.25 top-0 z-10 overflow-hidden rounded-b-[19px] pt-2 flex items-end justify-center pointer-events-none"
            style={
              maskBottom
                ? {
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 76%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 76%, transparent 100%)",
                  }
                : undefined
            }
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={avatarAlt || "Pratinjau avatar cutout"}
                className="max-h-full w-auto object-contain object-bottom select-none"
                style={{
                  transform: `translateY(${offsetY}px) scale(${scale})`,
                  transformOrigin: "bottom center",
                  filter: "drop-shadow(0 14px 18px rgba(15, 23, 42, 0.28))",
                }}
              />
            ) : (
              <div className="mb-10 text-center px-4">
                <Sparkles className="w-6 h-6 mx-auto opacity-45 mb-2" />
                <p className="text-xs opacity-65">
                  Unggah foto cutout PNG/WebP transparan
                </p>
              </div>
            )}
          </div>

          {/* Layer z-20: Vertical Editorial Status Label (hidden when availability_status === 'hidden') */}
          {profile.availability_status !== "hidden" && (
            <div
              className="absolute bottom-5 left-1 z-20 pointer-events-none select-none"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              <span className="font-montserrat font-semibold uppercase tracking-[0.2em] text-[10px] leading-none opacity-65">
                {profile.availability_status === "open"
                  ? "Open to Work"
                  : profile.availability_status === "limited"
                    ? "Limited"
                    : "Closed"}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 3 Pratinjau Wajib */}
      <NeumorphicCard className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">
              Pratinjau Cutout Transparan (3 Latar Wajib)
            </h2>
            <p className="text-xs text-(--text-muted)">
              Pastikan tepi cutout bersih tanpa halo putih di papan catur, mode terang, dan mode gelap.
            </p>
          </div>

          <label className="neu-button px-4 py-2.5 text-xs font-semibold text-(--accent) inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? "Mengunggah..." : "Unggah Foto Transparan"}</span>
            <input
              type="file"
              accept="image/png,image/webp"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {uploadMsg && (
          <p className="text-xs font-mono-data text-(--text-secondary) neu-card-inset px-3 py-2">
            {uploadMsg}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
          {renderPreviewCard("checkerboard", "1. Checkerboard (Alpha)")}
          {renderPreviewCard("light", "2. Light Mode")}
          {renderPreviewCard("dark", "3. Dark Mode")}
        </div>
      </NeumorphicCard>

      {/* Kontrol Slider Presisi */}
      <NeumorphicCard className="p-6 space-y-5">
        <h3 className="font-display text-base font-semibold">
          Kontrol Framing 2.5D Pop-Out
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-(--text-secondary)">
                Zoom / Scale
              </span>
              <span className="font-mono-data text-(--accent)">
                {scale.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.3}
              step={0.01}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full accent-(--accent) cursor-pointer"
            />
          </label>

          <label className="space-y-2 block">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-(--text-secondary)">
                Offset Vertikal
              </span>
              <span className="font-mono-data text-(--accent)">
                {offsetY}px
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              step={1}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="w-full accent-(--accent) cursor-pointer"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-medium text-(--text-secondary) block">
              Mode Latar Belakang (Backdrop `z-0`)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["grid", "Dot Grid"],
                  ["editorial_text", "Editorial"],
                  ["solid_soft", "Soft Tint"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBackdropMode(mode)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                    backdropMode === mode
                      ? "neu-card-inset text-(--accent) font-semibold"
                      : "neu-button text-(--text-secondary)"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-(--text-secondary) block">
              Soft Bottom Fade (`76% → 100%`)
            </span>
            <button
              type="button"
              onClick={() => setMaskBottom((v) => !v)}
              className={`w-full py-2.5 px-4 rounded-[14px] text-xs font-medium flex items-center justify-between cursor-pointer ${
                maskBottom
                  ? "neu-card-inset text-(--accent) font-semibold"
                  : "neu-button text-(--text-secondary)"
              }`}
            >
              <span>Gradasi Pudar Bawah</span>
              <span className="font-mono-data">
                {maskBottom ? "AKTIF" : "NONAKTIF"}
              </span>
            </button>
          </div>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-xs font-medium text-(--text-secondary)">
            Alt Text Avatar (Aksesibilitas &amp; SEO)
          </span>
          <input
            type="text"
            value={avatarAlt}
            onChange={(e) => setAvatarAlt(e.target.value)}
            placeholder="Potret personal..."
            className="neu-input"
          />
        </label>

        <div className="flex justify-end">
          <MorphButton
            status={saveStatus}
            onClick={handleSaveFraming}
            idleLabel="Simpan Pengaturan Framing"
            icon={<Save className="w-4 h-4" />}
          />
        </div>
      </NeumorphicCard>
    </div>
  );
}
