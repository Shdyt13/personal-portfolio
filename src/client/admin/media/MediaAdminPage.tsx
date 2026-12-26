import { useEffect, useState, type DragEvent, type ChangeEvent } from "react";
import { Copy, Check, Trash2, Upload, Image as ImageIcon } from "lucide-react";
import { adminApi, type MediaItem } from "../../lib/api";
import { compressImagePreservingAlpha } from "../../lib/imageCompression";
import { NeumorphicCard } from "../../components/NeumorphicCard";
import { useToast } from "../../components/ToastProvider";

export function MediaAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [folder, setFolder] = useState("projects");
  const [altText, setAltText] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMedia = () => {
    setLoading(true);
    adminApi
      .listMedia()
      .then((res) => setItems(res.items))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat media R2"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const rawFile of Array.from(files)) {
        const compressed = await compressImagePreservingAlpha(rawFile, {
          maxDimension: 1800,
          quality: 0.88,
        });
        await adminApi.uploadMedia(compressed, folder);
      }
      loadMedia();
      toast.success("Media diunggah", `${files.length} file berhasil disimpan ke R2.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengunggah aset";
      setError(msg);
      toast.error("Gagal mengunggah media", msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void uploadFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    void uploadFiles(e.target.files);
    e.target.value = "";
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.info("Disalin ke clipboard", text);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleDelete = async (key: string) => {
    try {
      await adminApi.deleteMedia(key);
      setItems((prev) => prev.filter((item) => item.key !== key));
      toast.success("Media dihapus dari R2", key);
    } catch (err) {
      toast.error(
        "Gagal menghapus media",
        err instanceof Error ? err.message : "Terjadi kesalahan.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-data text-xs uppercase tracking-widest text-(--text-muted)">
          /admin/media
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Media Manager Mini (Cloudflare R2)
        </h1>
      </div>

      {/* Drag & Drop Uploader */}
      <NeumorphicCard className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs text-(--text-secondary)">
              Folder Tujuan R2
            </span>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="neu-input cursor-pointer"
            >
              <option value="projects">projects/</option>
              <option value="gallery">gallery/</option>
              <option value="certificates">certificates/</option>
              <option value="og">og/</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs text-(--text-secondary)">
              Alt Text Default (untuk salin Markdown)
            </span>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Diagram arsitektur sistem..."
              className="neu-input"
            />
          </label>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`neu-card-inset p-8 text-center space-y-3 transition-colors ${
            dragging ? "border-(--accent)" : ""
          }`}
        >
          <Upload className="w-7 h-7 mx-auto text-(--accent)" />
          <p className="text-sm font-medium">
            {uploading
              ? "Mengompresi WebP & mengunggah ke R2..."
              : "Tarik & lepas gambar ke sini (otomatis kompresi WebP sisi klien)"}
          </p>
          <label className="neu-button inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-(--accent) cursor-pointer">
            <span>Pilih File Gambar</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {error && <p className="text-xs text-(--status-closed)">{error}</p>}
      </NeumorphicCard>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const isImage = !item.key.endsWith(".pdf");
          const mdSnippet = `![${altText || item.key}](${item.url})`;
          return (
            <NeumorphicCard key={item.key} className="p-4 space-y-3">
              <div className="h-36 rounded-[14px] overflow-hidden neu-card-inset flex items-center justify-center">
                {isImage ? (
                  <img
                    src={item.url}
                    alt={item.key}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center text-xs font-mono-data text-(--text-muted)">
                    <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-50" />
                    PDF Document
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <p className="font-mono-data text-[11px] truncate" title={item.key}>
                  {item.key}
                </p>
                <p className="font-mono-data text-[10px] text-(--text-muted)">
                  {(item.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(item.key, item.url)}
                  className="neu-button flex-1 py-1.5 px-2.5 text-[11px] font-mono-data inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  {copiedKey === item.key ? (
                    <>
                      <Check className="w-3 h-3 text-(--status-open)" /> Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> URL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(`${item.key}-md`, mdSnippet)}
                  className="neu-button py-1.5 px-2.5 text-[11px] font-mono-data cursor-pointer"
                  title="Salin sebagai Markdown"
                >
                  {copiedKey === `${item.key}-md` ? "✓ MD" : "MD"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.key)}
                  className="neu-button p-1.5 text-(--status-closed) cursor-pointer"
                  title="Hapus dari R2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </NeumorphicCard>
          );
        })}

        {!loading && items.length === 0 && (
          <NeumorphicCard inset className="sm:col-span-2 lg:col-span-3 p-8 text-center text-sm text-(--text-muted)">
            Bucket R2 masih kosong. Unggah gambar proyek atau avatar terlebih dahulu.
          </NeumorphicCard>
        )}
      </div>
    </div>
  );
}
